<?php

namespace App\Services\SMS;

interface SmsProviderInterface
{
    public function send(
        string $to,
        string $message,
        ?string $from = null
    ): array;
}