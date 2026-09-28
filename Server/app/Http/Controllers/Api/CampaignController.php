<?php

namespace App\Http\Controllers\Api;

use App\Jobs\SendSmsJob;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCampaignRequest;
use App\Http\Requests\UpdateCampaignRequest;
use App\Models\Campaign;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;


class CampaignController extends Controller
{
    /**
     * Get all campaigns
     */
    public function index(Request $request): JsonResponse
    {
        $campaigns = $request->user()
            ->campaigns()
            ->withCount('contacts')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Campaigns retrieved successfully.',
            'data' => $campaigns,
        ]);
    }

    /**
     * Create campaign
     */
    public function store(
        StoreCampaignRequest $request
    ): JsonResponse {
        $user = $request->user();

        // Security:
        // Only allow contacts belonging to current user.
        $contacts = $user->contacts()
            ->whereIn(
                'id',
                $request->validated('contact_ids')
            )
            ->get();

        if (
            $contacts->count() !==
            count($request->validated('contact_ids'))
        ) {
            return response()->json([
                'success' => false,
                'message' => 'One or more contacts do not belong to you.',
            ], 403);
        }

        $campaign = DB::transaction(function () use (
            $request,
            $user,
            $contacts
        ) {
            $campaign = $user->campaigns()->create([
                'name' => $request->validated('name'),
                'message' => $request->validated('message'),
                'status' => $request->filled('scheduled_at')
                    ? 'scheduled'
                    : 'draft',
                'scheduled_at' => $request->validated('scheduled_at'),
                'total_contacts' => $contacts->count(),
            ]);

            $campaign->contacts()->attach(
                $contacts->pluck('id')
            );

            return $campaign;
        });

        return response()->json([
            'success' => true,
            'message' => 'Campaign created successfully.',
            'data' => $campaign->load('contacts'),
        ], 201);
    }

    /**
     * Get one campaign
     */
    public function show(
        Request $request,
        string $id
    ): JsonResponse {
        $campaign = $request->user()
            ->campaigns()
            ->with('contacts')
            ->withCount('messages')
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Campaign retrieved successfully.',
            'data' => $campaign,
        ]);
    }

    /**
     * Update campaign
     */
    public function update(
        UpdateCampaignRequest $request,
        string $id
    ): JsonResponse {
        $campaign = $request->user()
            ->campaigns()
            ->findOrFail($id);

        if (
            in_array(
                $campaign->status,
                ['sending', 'completed']
            )
        ) {
            return response()->json([
                'success' => false,
                'message' => 'This campaign cannot be updated.',
            ], 422);
        }

        $data = $request->validated();

        if ($request->has('contact_ids')) {
            $contacts = $request->user()
                ->contacts()
                ->whereIn(
                    'id',
                    $request->validated('contact_ids')
                )
                ->get();

            if (
                $contacts->count() !==
                count($request->validated('contact_ids'))
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'One or more contacts do not belong to you.',
                ], 403);
            }

            $campaign->contacts()->sync(
                $contacts->pluck('id')
            );

            $data['total_contacts'] = $contacts->count();

            unset($data['contact_ids']);
        }

        $campaign->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Campaign updated successfully.',
            'data' => $campaign->fresh()->load('contacts'),
        ]);
    }


    /**
     * Send campaign
     */
    public function send(
        Request $request,
        string $id
    ): JsonResponse {
        $campaign = $request->user()
            ->campaigns()
            ->with('contacts')
            ->findOrFail($id);

        /*
        |--------------------------------------------------------------------------
        | Validate Campaign Status
        |--------------------------------------------------------------------------
        */

        if (in_array($campaign->status, [
            'sending',
            'completed',
            'cancelled',
            'scheduled',
        ])) {
            return response()->json([
                'success' => false,
                'message' => 'Campaign cannot be sent in its current status.',
            ], 422);
        }

        /*
        |--------------------------------------------------------------------------
        | Check Contacts
        |--------------------------------------------------------------------------
        */

        if ($campaign->contacts->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Campaign has no contacts.',
            ], 422);
        }
        $existingMessages = $campaign->messages()
            ->whereIn('status', [
                'sending',
                'sent',
            ])
            ->exists();

        if ($existingMessages) {
            return response()->json([
                'success' => false,
                'message' => 'Campaign already has messages that were sent or are being sent.',
            ], 422);
        }

        /*
        |--------------------------------------------------------------------------
        | Create Campaign Messages
        |--------------------------------------------------------------------------
        */

        $messageIds = [];

        DB::transaction(function () use (
            $campaign,
            &$messageIds
        ) {

            foreach ($campaign->contacts as $contact) {

                /*
                |--------------------------------------------------------------------------
                | Prevent Duplicate Campaign Messages
                |--------------------------------------------------------------------------
                */

                $message = Message::firstOrCreate(
                    [
                        'campaign_id' => $campaign->id,
                        'contact_id' => $contact->id,
                    ],
                    [
                        'user_id' => $campaign->user_id,
                        'phone' => $contact->phone,
                        'message' => $campaign->message,
                        'status' => 'pending',
                    ]
                );

                $messageIds[] = $message->id;
            }

            /*
            |--------------------------------------------------------------------------
            | Update Campaign Status
            |--------------------------------------------------------------------------
            */

            $campaign->update([
                'status' => 'sending',
                'total_contacts' => $campaign->contacts->count(),
            ]);
        });

        /*
        |--------------------------------------------------------------------------
        | Dispatch SMS Jobs
        |--------------------------------------------------------------------------
        |
        | Each contact gets its own queue job.
        |
        */

        foreach ($messageIds as $messageId) {
            SendSmsJob::dispatch($messageId);
        }

        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'success' => true,
            'message' => 'Campaign queued successfully.',
            'data' => [
                'campaign_id' => $campaign->id,
                'status' => 'sending',
                'total_contacts' => count($messageIds),
                'queued_messages' => count($messageIds),
            ],
        ]);
    }

    /**
     * Delete campaign
     */
    public function destroy(
        Request $request,
        string $id
    ): JsonResponse {
        $campaign = $request->user()
            ->campaigns()
            ->findOrFail($id);

        if ($campaign->status === 'sending') {
            return response()->json([
                'success' => false,
                'message' => 'Sending campaign cannot be deleted.',
            ], 422);
        }

        $campaign->delete();

        return response()->json([
            'success' => true,
            'message' => 'Campaign deleted successfully.',
        ]);
    }
}
