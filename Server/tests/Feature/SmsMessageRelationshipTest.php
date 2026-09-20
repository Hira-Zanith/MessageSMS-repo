<?php

namespace Tests\Feature;

use App\Models\Message;
use App\Models\SmsMessage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SmsMessageRelationshipTest extends TestCase
{
    use RefreshDatabase;

    public function test_message_can_have_multiple_sms_message_attempts(): void
    {
        $user = User::factory()->create();

        $message = Message::create([
            'user_id' => $user->id,
            'campaign_id' => null,
            'contact_id' => null,
            'phone' => '85500000001',
            'message' => 'Relationship test',
            'status' => 'sent',
            'provider_message_id' => null,
            'error_message' => null,
            'sent_at' => now(),
        ]);

        $firstAttempt = SmsMessage::create([
            'message_id' => $message->id,
            'user_id' => $user->id,
            'campaign_id' => null,
            'to' => '85500000001',
            'from' => 'MessageSMS',
            'message' => 'Relationship test',
            'provider' => 'mocean',
            'provider_message_id' => 'test-attempt-001',
            'status' => 'failed',
            'error_code' => 'TEST',
            'error_message' => 'Test failure',
        ]);

        $secondAttempt = SmsMessage::create([
            'message_id' => $message->id,
            'user_id' => $user->id,
            'campaign_id' => null,
            'to' => '85500000001',
            'from' => 'MessageSMS',
            'message' => 'Relationship test',
            'provider' => 'mocean',
            'provider_message_id' => 'test-attempt-002',
            'status' => 'delivered',
            'error_code' => null,
            'error_message' => null,
            'delivered_at' => now(),
        ]);

        $message->load('smsMessages');

        $this->assertCount(2, $message->smsMessages);

        $this->assertTrue(
            $message->smsMessages->contains(
                fn (SmsMessage $sms) => $sms->id === $firstAttempt->id
            )
        );

        $this->assertTrue(
            $message->smsMessages->contains(
                fn (SmsMessage $sms) => $sms->id === $secondAttempt->id
            )
        );

        $this->assertTrue(
            $secondAttempt->applicationMessage->is($message)
        );
    }
}