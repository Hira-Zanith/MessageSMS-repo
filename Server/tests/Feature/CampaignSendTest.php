<?php

namespace Tests\Feature;

use App\Jobs\SendSmsJob;
use App\Models\Campaign;
use App\Models\Contact;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class CampaignSendTest extends TestCase
{
    use RefreshDatabase;

    public function test_campaign_send_dispatches_sms_jobs(): void
    {
        Queue::fake();

        $user = User::factory()->create();

        $contact1 = Contact::create([
            'user_id' => $user->id,
            'name' => 'Test Contact 1',
            'phone' => '85500000001',
            'email' => null,
            'group' => 'test',
            'is_active' => true,
        ]);

        $contact2 = Contact::create([
            'user_id' => $user->id,
            'name' => 'Test Contact 2',
            'phone' => '85500000002',
            'email' => null,
            'group' => 'test',
            'is_active' => true,
        ]);

        $campaign = Campaign::create([
            'user_id' => $user->id,
            'name' => 'Queue Test Campaign',
            'message' => 'Test campaign message',
            'status' => 'draft',
            'scheduled_at' => null,
            'total_contacts' => 2,
            'sent_count' => 0,
            'failed_count' => 0,
        ]);

        $campaign->contacts()->attach([
            $contact1->id,
            $contact2->id,
        ]);

        $response = $this->actingAs($user, 'sanctum')
            ->postJson("/api/campaigns/{$campaign->id}/send");

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Campaign queued successfully.',
                'data' => [
                    'campaign_id' => $campaign->id,
                    'status' => 'sending',
                    'total_contacts' => 2,
                    'queued_messages' => 2,
                ],
            ]);

        Queue::assertPushed(
            SendSmsJob::class,
            2
        );

        Queue::assertPushed(
            SendSmsJob::class,
            function (SendSmsJob $job) use ($campaign) {
                return $job->messageId !== null;
            }
        );
    }
}

