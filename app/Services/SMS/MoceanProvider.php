<?php

namespace App\Services\SMS;

use Illuminate\Support\Facades\Http;
use RuntimeException;
use Illuminate\Support\Facades\Log;

class MoceanProvider implements SmsProviderInterface
{
    public function send(
        string $to,
        string $message,
        ?string $from = null
    ): array {
        Log::info('Mocean SMS Request', [
            'to' => $to,
            'from' => $from ?? config('services.mocean.from'),
            'dlr_url' => config('services.mocean.dlr_url'),
        ]);
        
        $response = Http::withToken(
            config('services.mocean.api_token')
        )->asForm()->post(  
            config('services.mocean.url'),
            [
                'mocean-to' => $to,
                'mocean-from' => $from ?? config('services.mocean.from'),
                'mocean-text' => $message,
                'mocean-resp-format' => 'json',
                'mocean-dlr-url' => config('services.mocean.dlr_url'),
            ]
        );

        if ($response->failed()) {
            throw new RuntimeException(
                'Mocean API request failed: ' . $response->body()
            );
        }

        $data = $response->json();

        $messageData = $data['messages'][0] ?? null;

        if (!$messageData) {
            throw new RuntimeException(
                'Invalid response from Mocean API.'
            );
        }

        if (($messageData['status'] ?? null) != 0) {
            throw new RuntimeException(
                $messageData['err_msg'] ?? 'Mocean SMS failed.'
            );
        }

        return [
            'success' => true,
            'message_id' => $messageData['msgid'] ?? null,
            'receiver' => $messageData['receiver'] ?? $to,
            'provider' => 'mocean',
        ];
    }
}