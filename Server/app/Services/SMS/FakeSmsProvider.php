<?php

namespace App\Services\SMS;

use Illuminate\Support\Facades\Log;
use RuntimeException;

class FakeSmsProvider implements SmsProviderInterface
{
    public function send(
        string $to,
        string $message,
        ?string $from = null
    ): array {
        // Controlled failure for testing retry/failure flow
        if (str_contains($to, '999999')) {
            Log::warning('FAKE SMS FAILED', [
                'to' => $to,
                'from' => $from,
                'message' => $message,
            ]);

            throw new RuntimeException(
                'Simulated failure from FakeSmsProvider'
            );
        }

        Log::info('FAKE SMS SENT', [
            'to' => $to,
            'from' => $from,
            'message' => $message,
        ]);

        return [
            'success' => true,
            'provider_message_id' => 'FAKE-' . uniqid(),
            'error_message' => null,
        ];
    }
}

