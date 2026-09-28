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
        $providerName = config(
            'services.sms.provider',
            'ramm'
        );

        $sender = $from
            ?? config('services.sms.from');

        $smsMessage = SmsMessage::create([
            'message_id' => $messageId,
            'user_id' => $userId,
            'campaign_id' => $campaignId,
            'to' => $to,
            'from' => $sender,
            'message' => $message,
            'provider' => $providerName,
            'status' => 'pending',
        ]);

        try {
            $result = $this->provider->send(
                $to,
                $message,
                $sender
            );

            $smsMessage->update([
                'status' => 'sent',
                'provider_message_id' =>
                    $result['message_id'] ?? null,
            ]);

            return [
                'success' => true,
                'sms_message_id' => $smsMessage->id,
                'provider_message_id' =>
                    $result['message_id'] ?? null,
                'status' => 'sent',
                'provider' => $providerName,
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