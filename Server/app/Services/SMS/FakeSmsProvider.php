<?php

namespace App\Services\SMS;

use Illuminate\Support\Facades\Log;

class FakeSmsProvider implements SmsProviderInterface
{
    public function send(
        string $phone,
        string $message
    ): array {
        Log::info('FAKE SMS SENT', [
            'phone' => $phone,
            'message' => $message,
        ]);

        return [
            'success' => true,
            'provider_message_id' => 'FAKE-' . uniqid(),
            'error_message' => null,
        ];
    }
}