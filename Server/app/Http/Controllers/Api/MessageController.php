<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendSmsJob;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /**
     * Get all messages
     */
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()
            ->messages()
            ->with([
                'contact',
                'campaign',
                'smsMessages',
            ]);

        if ($request->filled('status')) {
            $query->where(
                'status',
                $request->query('status')
            );
        }

        if ($request->filled('delivery_status')) {
            $query->where(
                'delivery_status',
                $request->query('delivery_status')
            );
        }

        if ($request->filled('campaign_id')) {
            $query->where(
                'campaign_id',
                $request->query('campaign_id')
            );
        }

        $messages = $query
            ->latest()
            ->paginate(50);

        return response()->json([
            'success' => true,
            'message' => 'Messages retrieved successfully.',
            'data' => $messages,
        ]);
    }

    /**
     * Get one message
     */
    public function show(
        Request $request,
        string $id
    ): JsonResponse {
        $message = $request->user()
            ->messages()
            ->with([
                'contact',
                'campaign',
                'smsMessages',
            ])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Message retrieved successfully.',
            'data' => $message,
        ]);
    }

    /**
     * Retry failed message
     */
    public function retry(
        Request $request,
        string $id
    ): JsonResponse {
        $message = $request->user()
            ->messages()
            ->findOrFail($id);

        if (
            $message->status !== 'failed'
            && $message->delivery_status !== 'failed'
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Only failed messages can be retried.',
            ], 422);
        }

        $message->update([
            'status' => 'pending',
            'delivery_status' => 'pending',
            'delivered_at' => null,
            'error_message' => null,
        ]);

        SendSmsJob::dispatch($message->id);

        return response()->json([
            'success' => true,
            'message' => 'Message queued for retry.',
            'data' => $message->fresh(),
        ]);
    }

    /**
     * Cancel message
     */

    public function cancel(
        Request $request,
        string $id
    ): JsonResponse {
        $message = $request->user()
            ->messages()
            ->findOrFail($id);

        if (!in_array($message->status, [
            'pending',
            'sending',
        ])) {
            return response()->json([
                'success' => false,
                'message' => 'Only pending or sending messages can be cancelled.',
            ], 422);
        }

        $message->update([
            'status' => 'cancelled',
            'delivery_status' => 'cancelled',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Message cancelled successfully.',
            'data' => $message->fresh(),
        ]);
    }


}
