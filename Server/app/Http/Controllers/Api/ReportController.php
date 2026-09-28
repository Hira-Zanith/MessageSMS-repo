<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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

        /*
        |--------------------------------------------------------------------------
        | Basic totals
        |--------------------------------------------------------------------------
        */

        $totalContacts = $user->contacts()->count();
        $totalCampaigns = $user->campaigns()->count();

        /*
        |--------------------------------------------------------------------------
        | Application message statistics
        |--------------------------------------------------------------------------
        */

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

        $sendingMessages = $user->messages()
            ->where('status', 'sending')
            ->count();

        $cancelledMessages = $user->messages()
            ->where('status', 'cancelled')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Delivery statistics
        |--------------------------------------------------------------------------
        */

        $deliveredMessages = $user->messages()
            ->where('delivery_status', 'delivered')
            ->count();

        $deliveryFailedMessages = $user->messages()
            ->where('delivery_status', 'failed')
            ->count();

        $expiredMessages = $user->messages()
            ->where('delivery_status', 'expired')
            ->count();

        $deliveryPendingMessages = $user->messages()
            ->where('delivery_status', 'pending')
            ->count();

        $deliverySentMessages = $user->messages()
            ->where('delivery_status', 'sent')
            ->count();

        $deliveryCancelledMessages = $user->messages()
            ->where('delivery_status', 'cancelled')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Delivery rate
        |--------------------------------------------------------------------------
        */

        $deliveryRate = $sentMessages > 0
            ? round(
                ($deliveredMessages / $sentMessages) * 100,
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

                    // Application status
                    'sent' => $sentMessages,
                    'failed' => $failedMessages,
                    'pending' => $pendingMessages,
                    'sending' => $sendingMessages,
                    'cancelled' => $cancelledMessages,

                    // Delivery status
                    'delivery_sent' => $deliverySentMessages,
                    'delivered' => $deliveredMessages,
                    'delivery_failed' => $deliveryFailedMessages,
                    'expired' => $expiredMessages,
                    'delivery_pending' => $deliveryPendingMessages,
                    'delivery_cancelled' => $deliveryCancelledMessages,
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
                'smsMessages',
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
    public function failed(Request $request): JsonResponse
    {
        $messages = $request->user()
            ->messages()
            ->with(['contact', 'campaign', 'smsMessages'])
            ->where(function ($query) {
                $query->where('status', 'failed')
                    ->orWhere('delivery_status', 'failed');
            })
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
        /*
        |--------------------------------------------------------------------------
        | Find campaign belonging to authenticated user
        |--------------------------------------------------------------------------
        */

        $campaign = $request->user()
            ->campaigns()
            ->findOrFail($id);

        /*
        |--------------------------------------------------------------------------
        | Application message statistics
        |--------------------------------------------------------------------------
        */

        $total = $campaign->messages()->count();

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

        /*
        |--------------------------------------------------------------------------
        | Provider delivery statistics
        |--------------------------------------------------------------------------
        */

        $delivered = $campaign->messages()
            ->where('delivery_status', 'delivered')
            ->count();

        $deliveryFailed = $campaign->messages()
            ->where('delivery_status', 'failed')
            ->count();

        $expired = $campaign->messages()
            ->where('delivery_status', 'expired')
            ->count();

        $deliveryPending = $campaign->messages()
            ->where('delivery_status', 'pending')
            ->count();

        $deliverySent = $campaign->messages()
            ->where('delivery_status', 'sent')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Delivery rate
        |
        | Delivered / Sent * 100
        |--------------------------------------------------------------------------
        */

        $deliveryRate = $sent > 0
            ? round(
                ($delivered / $sent) * 100,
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
                    'delivered' => $delivered,
                    'delivery_failed' => $deliveryFailed,
                    'expired' => $expired,
                    'delivery_pending' => $deliveryPending,
                    'delivery_sent' => $deliverySent,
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
