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
    public function dashboard(Request $request): JsonResponse
    {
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
        | Messages
        |--------------------------------------------------------------------------
        */

        $messages = $user->messages();

        $totalMessages = (clone $messages)->count();

        // Application status
        $sentMessages = (clone $messages)
            ->where('status', 'sent')
            ->count();

        $failedMessages = (clone $messages)
            ->where('status', 'failed')
            ->count();

        $pendingMessages = (clone $messages)
            ->where('status', 'pending')
            ->count();

        $sendingMessages = (clone $messages)
            ->where('status', 'sending')
            ->count();

        $cancelledMessages = (clone $messages)
            ->where('status', 'cancelled')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Delivery status
        |--------------------------------------------------------------------------
        */

        $deliveredMessages = (clone $messages)
            ->where('delivery_status', 'delivered')
            ->count();

        $deliveryFailedMessages = (clone $messages)
            ->where('delivery_status', 'failed')
            ->count();

        $expiredMessages = (clone $messages)
            ->where('delivery_status', 'expired')
            ->count();

        $deliveryPendingMessages = (clone $messages)
            ->where('delivery_status', 'pending')
            ->count();

        $deliverySentMessages = (clone $messages)
            ->where('delivery_status', 'sent')
            ->count();

        $deliveryCancelledMessages = (clone $messages)
            ->where('delivery_status', 'cancelled')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Delivery rate
        |--------------------------------------------------------------------------
        |
        | Pending messages are not included.
        |
        | Delivery Rate =
        | Delivered / (Delivered + Failed) * 100
        |
        */

        $deliveryTotal = $deliveredMessages + $deliveryFailedMessages;

        $deliveryRate = $deliveryTotal > 0
            ? round(
                ($deliveredMessages / $deliveryTotal) * 100,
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
    public function sent(Request $request): JsonResponse
    {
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
            ->with([
                'contact',
                'campaign',
                'smsMessages',
            ])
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

        $messages = $campaign->messages();

        $total = (clone $messages)->count();

        $sent = (clone $messages)
            ->where('status', 'sent')
            ->count();

        $failed = (clone $messages)
            ->where('status', 'failed')
            ->count();

        $pending = (clone $messages)
            ->where('status', 'pending')
            ->count();

        $sending = (clone $messages)
            ->where('status', 'sending')
            ->count();

        $cancelled = (clone $messages)
            ->where('status', 'cancelled')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Provider delivery statistics
        |--------------------------------------------------------------------------
        */

        $delivered = (clone $messages)
            ->where('delivery_status', 'delivered')
            ->count();

        $deliveryFailed = (clone $messages)
            ->where('delivery_status', 'failed')
            ->count();

        $expired = (clone $messages)
            ->where('delivery_status', 'expired')
            ->count();

        $deliveryPending = (clone $messages)
            ->where('delivery_status', 'pending')
            ->count();

        $deliverySent = (clone $messages)
            ->where('delivery_status', 'sent')
            ->count();

        $deliveryCancelled = (clone $messages)
            ->where('delivery_status', 'cancelled')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Delivery rate
        |--------------------------------------------------------------------------
        |
        | Pending messages are not included.
        |
        */

        $deliveryTotal = $delivered + $deliveryFailed;

        $deliveryRate = $deliveryTotal > 0
            ? round(
                ($delivered / $deliveryTotal) * 100,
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

                    // Application status
                    'sent' => $sent,
                    'failed' => $failed,
                    'pending' => $pending,
                    'sending' => $sending,
                    'cancelled' => $cancelled,

                    // Delivery status
                    'delivery_sent' => $deliverySent,
                    'delivered' => $delivered,
                    'delivery_failed' => $deliveryFailed,
                    'expired' => $expired,
                    'delivery_pending' => $deliveryPending,
                    'delivery_cancelled' => $deliveryCancelled,
                ],

                'delivery_rate' => $deliveryRate,
            ],
        ]);
    }
}

