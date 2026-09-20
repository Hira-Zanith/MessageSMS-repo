<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SmsMessage;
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
        |
        | messages table:
        | pending, sending, sent, failed, cancelled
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
        | Provider delivery statistics
        |
        | sms_messages table:
        | pending, sent, delivered, failed, expired, cancelled
        |--------------------------------------------------------------------------
        */

        $deliveredMessages = $user->messages()
            ->whereHas('smsMessages', function ($query) {
                $query->where('status', 'delivered');
            })
            ->count();

        $expiredMessages = $user->messages()
            ->whereHas('smsMessages', function ($query) {
                $query->where('status', 'expired');
            })
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Delivery rate
        |
        | Delivery Rate = Delivered / Sent * 100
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
                    'sent' => $sentMessages,
                    'delivered' => $deliveredMessages,
                    'failed' => $failedMessages,
                    'expired' => $expiredMessages,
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
    public function failed(
        Request $request
    ): JsonResponse {
        $messages = $request->user()
            ->messages()
            ->where('status', 'failed')
            ->with([
                'contact',
                'campaign',
                'smsMessages',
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
            ->whereHas('smsMessages', function ($query) {
                $query->where('status', 'delivered');
            })
            ->count();

        $expired = $campaign->messages()
            ->whereHas('smsMessages', function ($query) {
                $query->where('status', 'expired');
            })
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
                    'failed' => $failed,
                    'expired' => $expired,
                    'pending' => $pending,
                    'sending' => $sending,
                    'cancelled' => $cancelled,
                ],

                'delivery_rate' => $deliveryRate,
            ],
        ]);
    }
}
