<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    /**
     * Dashboard report
     */
    public function dashboard(
        Request $request
    ): JsonResponse {
        $user = $request->user();

        $totalContacts = $user->contacts()->count();

        $totalCampaigns = $user->campaigns()->count();

        $totalMessages = $user->messages()->count();

        $sentMessages = $user->messages()
            ->where('status', 'sent')
            ->count();

        $failedMessages = $user->messages()
            ->where('status', 'failed')
            ->count();

        $pendingMessages = $user->messages()
            ->where('status', 'pending')
            ->count();

        $cancelledMessages = $user->messages()
            ->where('status', 'cancelled')
            ->count();

        $sendingMessages = $user->messages()
            ->where('status', 'sending')
            ->count();

        $deliveryRate = $totalMessages > 0
            ? round(
                ($sentMessages / $totalMessages) * 100,
                2
            )
            : 0;

        return response()->json([
            'success' => true,
            'message' => 'Dashboard report retrieved successfully.',
            'data' => [
                'contacts' => [
                    'total' => $totalContacts,
                ],

                'campaigns' => [
                    'total' => $totalCampaigns,
                ],

                'messages' => [
                    'total' => $totalMessages,
                    'sent' => $sentMessages,
                    'failed' => $failedMessages,
                    'pending' => $pendingMessages,
                    'sending' => $sendingMessages,
                    'cancelled' => $cancelledMessages,
                ],

                'delivery_rate' => $deliveryRate,
            ],
        ]);
    }

    /**
     * Sent messages report
     */
    public function sent(
        Request $request
    ): JsonResponse {
        $messages = $request->user()
            ->messages()
            ->where('status', 'sent')
            ->with([
                'contact',
                'campaign',
            ])
            ->latest('sent_at')
            ->paginate(50);

        return response()->json([
            'success' => true,
            'message' => 'Sent messages report retrieved successfully.',
            'data' => $messages,
        ]);
    }

    /**
     * Failed messages report
     */
    public function failed(
        Request $request
    ): JsonResponse {
        $messages = $request->user()
            ->messages()
            ->where('status', 'failed')
            ->with([
                'contact',
                'campaign',
            ])
            ->latest()
            ->paginate(50);

        return response()->json([
            'success' => true,
            'message' => 'Failed messages report retrieved successfully.',
            'data' => $messages,
        ]);
    }

    /**
     * Campaign report
     */
    public function campaign(
        Request $request,
        string $id
    ): JsonResponse {
        $campaign = $request->user()
            ->campaigns()
            ->findOrFail($id);

        $messages = $campaign->messages();

        $total = $messages->count();

        $sent = $campaign->messages()
            ->where('status', 'sent')
            ->count();

        $failed = $campaign->messages()
            ->where('status', 'failed')
            ->count();

        $pending = $campaign->messages()
            ->where('status', 'pending')
            ->count();

        $sending = $campaign->messages()
            ->where('status', 'sending')
            ->count();

        $cancelled = $campaign->messages()
            ->where('status', 'cancelled')
            ->count();

        $deliveryRate = $total > 0
            ? round(
                ($sent / $total) * 100,
                2
            )
            : 0;

        return response()->json([
            'success' => true,
            'message' => 'Campaign report retrieved successfully.',
            'data' => [
                'campaign' => [
                    'id' => $campaign->id,
                    'name' => $campaign->name,
                    'status' => $campaign->status,
                ],

                'messages' => [
                    'total' => $total,
                    'sent' => $sent,
                    'failed' => $failed,
                    'pending' => $pending,
                    'sending' => $sending,
                    'cancelled' => $cancelled,
                ],

                'delivery_rate' => $deliveryRate,
            ],
        ]);
    }
}