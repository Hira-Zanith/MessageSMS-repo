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

    public int $tries = 3;

    public int $backoff = 10;

    public function __construct(
        public int $messageId
    ) {
    }

    public function handle(SmsService $smsService): void
    {
        $message = Message::find($this->messageId);

        if (!$message) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Prevent duplicate sending
        |--------------------------------------------------------------------------
        */

        if (in_array($message->status, [
            'sent',
            'cancelled',
        ])) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Mark message as sending
        |--------------------------------------------------------------------------
        */

        $message->update([
            'status' => 'sending',
            'error_message' => null,
        ]);

        try {

            /*
            |--------------------------------------------------------------------------
            | Send SMS through SmsService
            |--------------------------------------------------------------------------
            */

            $result = $smsService->send(
                $message->phone,
                $message->message
            );

            /*
            |--------------------------------------------------------------------------
            | Check provider response
            |--------------------------------------------------------------------------
            */

            if (!$result['success']) {

                $message->update([
                    'status' => 'failed',
                    'error_message' => $result['error_message'],
                ]);

                $this->updateCampaignCounters($message);

                Log::error('SMS sending failed', [
                    'message_id' => $message->id,
                    'phone' => $message->phone,
                    'error' => $result['error_message'],
                ]);

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | SMS successfully sent
            |--------------------------------------------------------------------------
            */

            $message->update([
                'status' => 'sent',
                'sent_at' => now(),
                'provider_message_id' =>
                    $result['provider_message_id'],
                'error_message' => null,
            ]);

            $this->updateCampaignCounters($message);

            Log::info('SMS sent successfully', [
                'message_id' => $message->id,
                'phone' => $message->phone,
                'provider_message_id' =>
                    $result['provider_message_id'],
            ]);

        } catch (\Throwable $exception) {

            /*
            |--------------------------------------------------------------------------
            | Unexpected error
            |--------------------------------------------------------------------------
            */

            $message->update([
                'status' => 'failed',
                'error_message' => $exception->getMessage(),
            ]);

            $this->updateCampaignCounters($message);

            Log::error('SMS sending exception', [
                'message_id' => $message->id,
                'phone' => $message->phone,
                'error' => $exception->getMessage(),
            ]);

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

        $sentCount = $campaign->messages()
            ->where('status', 'sent')
            ->count();

        $failedCount = $campaign->messages()
            ->where('status', 'failed')
            ->count();

        $pendingCount = $campaign->messages()
            ->whereIn('status', [
                'pending',
                'sending',
            ])
            ->count();

        $campaign->update([
            'sent_count' => $sentCount,
            'failed_count' => $failedCount,
            'status' => $pendingCount === 0
                ? 'completed'
                : 'sending',
        ]);
    }
}