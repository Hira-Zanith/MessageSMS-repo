<?php

namespace App\Services\SMS;

use App\Models\SmsMessage;

class SmsService
{
    public function __construct(
        protected SmsProviderInterface $provider
    ) {
    }

    public function send(
        int $userId,
        string $to,
        string $message,
        ?string $from = null,
        ?int $campaignId = null,
        ?int $messageId = null
    ): array {
        // Create pending message
        $smsMessage = SmsMessage::create([
            'user_id' => $userId,
            'campaign_id' => $campaignId,
            'message_id' => $messageId,
            'to' => $to,
            'from' => $from ?? config('services.mocean.from'),
            'message' => $message,
            'provider' => 'mocean',
            'status' => 'pending',
        ]);

        try {
            // Send SMS through provider
            $result = $this->provider->send(
                $to,
                $message,
                $from
            );

            // Update database after successful API request
            $smsMessage->update([
                'status' => 'sent',
                'provider_message_id' => $result['message_id'] ?? null,
            ]);

            return [
                'success' => true,
                'sms_message_id' => $smsMessage->id,
                'provider_message_id' => $result['message_id'] ?? null,
                'status' => 'sent',
                'provider' => 'mocean',
            ];

        } catch (\Throwable $e) {

            $smsMessage->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }
    }
}