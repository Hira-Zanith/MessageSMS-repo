<?php

namespace Tests\Feature;

use App\Jobs\SendSmsJob;
use App\Models\Campaign;
use App\Models\Contact;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class MessageRetryTest extends TestCase
{
    use RefreshDatabase;

    public function test_failed_message_can_be_retried(): void
    {
        Queue::fake();

        $user = User::factory()->create();

        $campaign = Campaign::create([
            'user_id' => $user->id,
            'name' => 'Retry Test Campaign',
            'message' => 'Retry test message',
            'status' => 'completed',
            'total_contacts' => 1,
            'sent_count' => 0,
            'failed_count' => 1,
        ]);

        $contact = Contact::create([
            'user_id' => $user->id,
            'name' => 'Retry Test Contact',
            'phone' => '855000000001',
        ]);

        $message = Message::create([
            'user_id' => $user->id,
            'campaign_id' => $campaign->id,
            'contact_id' => $contact->id,
            'phone' => $contact->phone,
            'message' => 'Retry test',
            'status' => 'failed',
            'delivery_status' => 'failed',
            'error_message' => 'Simulated failure',
        ]);

        $response = $this->actingAs($user)
            ->postJson("/api/messages/{$message->id}/retry");

        $response
            ->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Message queued for retry.',
            ]);

        $message->refresh();

        $this->assertSame('pending', $message->status);
        $this->assertSame('pending', $message->delivery_status);
        $this->assertNull($message->error_message);

        Queue::assertPushed(
            SendSmsJob::class,
            function ($job) use ($message) {
                return $job->messageId === $message->id;
            }
        );
    }
    public function test_delivery_failed_message_can_be_retried(): void
    {
        Queue::fake();

        $user = User::factory()->create();

        $campaign = Campaign::create([
            'user_id' => $user->id,
            'name' => 'Delivery Retry Test Campaign',
            'message' => 'Delivery retry test message',
            'status' => 'completed',
            'total_contacts' => 1,
            'sent_count' => 1,
            'failed_count' => 0,
        ]);

        $contact = Contact::create([
            'user_id' => $user->id,
            'name' => 'Delivery Retry Test Contact',
            'phone' => '855000000002',
        ]);

        $message = Message::create([
            'user_id' => $user->id,
            'campaign_id' => $campaign->id,
            'contact_id' => $contact->id,
            'phone' => $contact->phone,
            'message' => 'Delivery retry test',
            'status' => 'sent',
            'delivery_status' => 'failed',
            'error_message' => 'SMS was not delivered',
        ]);

        $response = $this->actingAs($user)
            ->postJson("/api/messages/{$message->id}/retry");

        $response
            ->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Message queued for retry.',
            ]);

        $message->refresh();

        $this->assertSame('pending', $message->status);
        $this->assertSame('pending', $message->delivery_status);
        $this->assertNull($message->error_message);

        Queue::assertPushed(
            SendSmsJob::class,
            function ($job) use ($message) {
                return $job->messageId === $message->id;
            }
        );
    }
}