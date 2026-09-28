<?php

namespace App\Services\SMS;

use App\Models\Message;
use App\Models\SmsMessage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class RammStatusService
{
    public function fetchAndProcess(): int
    {
        $url = rtrim(config('services.ramm.host'), '/')
            . config('services.ramm.status_endpoint');

        $response = Http::timeout(30)
            ->acceptJson()
            ->asJson()
            ->post($url, [
                'id' => config('services.ramm.login'),
                'password' => config('services.ramm.api_key'),
            ]);

        if ($response->status() === 401) {
            throw new RuntimeException(
                'RAMM API unauthorized.'
            );
        }

        if ($response->status() === 429) {
            throw new RuntimeException(
                'RAMM status rate limit exceeded.'
            );
        }

        if ($response->status() >= 500) {
            throw new RuntimeException(
                'RAMM status server error: '
                . $response->status()
            );
        }

        if ($response->failed()) {
            throw new RuntimeException(
                'RAMM status API error: '
                . $response->status()
                . ' - '
                . $response->body()
            );
        }

        $statuses = $response->json();

        if (empty($statuses)) {
            return 0;
        }

        $processed = 0;

        foreach ($statuses as $status) {
            if (empty($status['id'])) {
                continue;
            }

            $this->processStatus($status);

            $processed++;
        }

        return $processed;
    }

    protected function processStatus(array $status): void
    {
        $providerMessageId = $status['id'];

        $message = Message::query()
            ->where(
                'provider_message_id',
                $providerMessageId
            )
            ->first();

        $smsMessage = SmsMessage::query()
            ->where(
                'provider_message_id',
                $providerMessageId
            )
            ->first();

        if (!$message && !$smsMessage) {
            Log::warning(
                'RAMM status received for unknown message.',
                [
                    'provider_message_id' =>
                        $providerMessageId,
                ]
            );

            return;
        }

        $deliveryStatus = $this->mapStatus($status);

        $deliveredAt = null;

        if (
            !empty($status['delivered_at'])
            && $deliveryStatus === 'delivered'
        ) {
            $deliveredAt = now()->setTimestamp(
                (int) $status['delivered_at']
            );
        }

        if ($message) {
            $message->update([
                'delivery_status' => $deliveryStatus,
                'delivered_at' => $deliveredAt,
            ]);
        }

        if ($smsMessage) {
            $smsMessage->update([
                'status' => $deliveryStatus,
                'delivered_at' => $deliveredAt,
            ]);
        }
    }

    protected function mapStatus(array $status): string
    {
        if (!empty($status['delivery'])) {
            return 'delivered';
        }

        if (!empty($status['undelivery'])) {
            return 'failed';
        }

        if (!empty($status['expired'])) {
            return 'expired';
        }

        if (!empty($status['rejected'])) {
            return 'failed';
        }

        if (!empty($status['unknown'])) {
            return 'failed';
        }

        if (!empty($status['send'])) {
            return 'sent';
        }

        return 'pending';
    }
}