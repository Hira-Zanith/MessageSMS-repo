<?php

namespace App\Services\SMS;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class RammProvider implements SmsProviderInterface
{
    public function send(
        string $to,
        string $message,
        ?string $from = null
    ): array {
        $url = rtrim(config('services.ramm.host'), '/')
            . config('services.ramm.sms_endpoint');

        $response = Http::timeout(30)
            ->acceptJson()
            ->asJson()
            ->post($url, [
                'id' => config('services.ramm.login'),
                'password' => config('services.ramm.api_key'),
                'pack' => [
                    [
                        'phone' => $to,
                        'message' => $message,
                        'tag' => 'messagesms',
                    ],
                ],
            ]);

        if ($response->failed()) {
            throw new RuntimeException(
                'RAMM API error: '
                . $response->status()
                . ' - '
                . $response->body()
            );
        }

        $data = $response->json();

        if (
            !is_array($data) ||
            empty($data[0]['id'])
        ) {
            throw new RuntimeException(
                'Invalid response from RAMM API.'
            );
        }

        return [
            'success' => true,
            'message_id' => $data[0]['id'],
            'phone' => $data[0]['phone'] ?? $to,
            'provider' => 'ramm',
            'status' => 'sent',
        ];
    }
}