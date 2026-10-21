<?php

namespace App\Jobs;

use App\Models\Message;
use App\Services\SMS\SmsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SendSmsJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Number of times Laravel will retry this job.
     */
    public int $tries = 3;

    /**
     * Wait 10 seconds before retrying.
     */
    public int $backoff = 10;

    public function __construct(
        public int $messageId
    ) {
    }

    /**
     * Send one campaign message.
     */
    public function handle(SmsService $smsService): void
    {
        $claimed = Message::query()
            ->whereKey($this->messageId)
            ->where('status', 'pending')
            ->update([
                'status' => 'sending',
                'error_message' => null,
            ]);

        if ($claimed !== 1) {
            Log::info('SMS job skipped because message was already claimed or finalized.', [
                'message_id' => $this->messageId,
            ]);

            return;
        }

        $message = Message::find($this->messageId);

        if (!$message) {
            Log::warning('Campaign message disappeared after being claimed.', [
                'message_id' => $this->messageId,
            ]);

            return;
        }

        try {
            $result = $smsService->send(
                userId: $message->user_id,
                to: $message->phone,
                message: $message->message,
                from: null,
                campaignId: $message->campaign_id,
                messageId: $message->id,
            );

            $message->update([
                'status' => 'sent',
                'delivery_status' => 'sent',
                'sent_at' => now(),
                'provider_message_id' =>
                    $result['provider_message_id'] ?? null,
                'error_message' => null,
            ]);

            $this->updateCampaignCounters($message);

            Log::info('Campaign SMS sent successfully.', [
                'message_id' => $message->id,
                'campaign_id' => $message->campaign_id,
                'phone' => $message->phone,
                'provider_message_id' =>
                    $result['provider_message_id'] ?? null,
            ]);

        } catch (\Throwable $exception) {
            if ($this->attempts() < $this->tries) {
                $message->update([
                    'status' => 'pending',
                    'error_message' => $exception->getMessage(),
                ]);

                Log::warning('Campaign SMS sending failed. Job will retry.', [
                    'message_id' => $message->id,
                    'campaign_id' => $message->campaign_id,
                    'phone' => $message->phone,
                    'attempt' => $this->attempts(),
                    'max_attempts' => $this->tries,
                    'error' => $exception->getMessage(),
                ]);
            } else {
                $message->update([
                    'status' => 'failed',
                    'delivery_status' => 'failed',
                    'error_message' => $exception->getMessage(),
                ]);

                $this->updateCampaignCounters($message);

                Log::error('Campaign SMS sending failed permanently.', [
                    'message_id' => $message->id,
                    'campaign_id' => $message->campaign_id,
                    'phone' => $message->phone,
                    'attempt' => $this->attempts(),
                    'max_attempts' => $this->tries,
                    'error' => $exception->getMessage(),
                ]);
            }

            throw $exception;
        }
    }

    /**
     * Update campaign counters.
     */
    private function updateCampaignCounters(
        Message $message
    ): void {
        if (!$message->campaign_id) {
            return;
        }

        $campaign = $message->campaign;

        if (!$campaign) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Count Sent Messages
        |--------------------------------------------------------------------------
        */

        $sentCount = $campaign->messages()
            ->where('status', 'sent')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Count Failed Messages
        |--------------------------------------------------------------------------
        */

        $failedCount = $campaign->messages()
            ->where('status', 'failed')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Count Pending/Sending Messages
        |--------------------------------------------------------------------------
        */

        $pendingCount = $campaign->messages()
            ->whereIn('status', [
                'pending',
                'sending',
            ])
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Update Campaign
        |--------------------------------------------------------------------------
        */

        $campaign->update([
            'sent_count' => $sentCount,
            'failed_count' => $failedCount,
            'status' => $pendingCount === 0
                ? 'completed'
                : 'sending',
        ]);
    }
}
