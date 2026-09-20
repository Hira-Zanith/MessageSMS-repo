<?php

namespace Tests\Feature;

use App\Jobs\SendSmsJob;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class SendSmsJobRetryTest extends TestCase
{
    public function test_send_sms_job_is_dispatched(): void
    {
        Queue::fake();

        $messageId = 123;

        SendSmsJob::dispatch($messageId);

        Queue::assertPushed(
            SendSmsJob::class,
            function (SendSmsJob $job) use ($messageId) {
                return $job->messageId === $messageId;
            }
        );
    }
}

