<?php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Models\SmsMessage;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class SmsWebhookController extends Controller
{
    public function deliveryReport(Request $request)
    {
        $providerMessageId = $request->input('mocean-msgid');
        $deliveryStatus = $request->input('mocean-dlr-status');
        $errorCode = $request->input('mocean-error-code');

        Log::info('Mocean delivery report received.', [
            'provider_message_id' => $providerMessageId,
            'delivery_status' => $deliveryStatus,
            'error_code' => $errorCode,
        ]);

        /*
        |--------------------------------------------------------------------------
        | Validate required fields
        |--------------------------------------------------------------------------
        */

        if (
            blank($providerMessageId) ||
            blank($deliveryStatus)
        ) {
            Log::warning('Invalid Mocean delivery report.', [
                'payload' => $request->all(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Invalid delivery report.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        /*
        |--------------------------------------------------------------------------
        | Validate Mocean delivery status
        |--------------------------------------------------------------------------
        */

        $status = match ((string) $deliveryStatus) {
            '1' => 'delivered',
            '2' => 'failed',
            '3' => 'expired',
            default => null,
        };

        if ($status === null) {
            Log::warning('Unknown Mocean delivery status.', [
                'provider_message_id' => $providerMessageId,
                'delivery_status' => $deliveryStatus,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unknown delivery status.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        /*
        |--------------------------------------------------------------------------
        | Find SMS message by Mocean message ID
        |--------------------------------------------------------------------------
        */

        $smsMessage = SmsMessage::where(
            'provider_message_id',
            $providerMessageId
        )->first();

        if (!$smsMessage) {
            Log::warning('SMS message not found.', [
                'provider_message_id' => $providerMessageId,
            ]);

            /*
            | Mocean retries delivery reports when it does not receive HTTP 200.
            | We acknowledge the request even when the message is no longer
            | available in our database.
            */

            return response()->json([
                'success' => true,
                'message' => 'Delivery report acknowledged.',
            ], Response::HTTP_OK);
        }

        /*
        |--------------------------------------------------------------------------
        | Prevent status regression
        |--------------------------------------------------------------------------
        */

        if (
            $smsMessage->status === 'delivered' &&
            $status !== 'delivered'
        ) {
            Log::warning('Ignoring SMS status regression.', [
                'sms_message_id' => $smsMessage->id,
                'provider_message_id' => $providerMessageId,
                'current_status' => $smsMessage->status,
                'incoming_status' => $status,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Delivery report already finalized.',
            ], Response::HTTP_OK);
        }

        /*
        |--------------------------------------------------------------------------
        | Update SMS delivery status
        |--------------------------------------------------------------------------
        */

        $smsMessage->update([
            'status' => $status,
            'error_code' => $errorCode ?: null,
            'delivered_at' => $status === 'delivered'
                ? now()
                : null,
        ]);

        if ($smsMessage->applicationMessage) {
            $applicationMessage = $smsMessage->applicationMessage;

            $applicationMessage->update([
                'delivery_status' => $status,
                'delivered_at' => $status === 'delivered'
                    ? now()
                    : null,
            ]);
        }

        Log::info('SMS delivery status updated.', [
            'sms_message_id' => $smsMessage->id,
            'provider_message_id' => $providerMessageId,
            'status' => $status,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Delivery report processed successfully.',
        ], Response::HTTP_OK);
    }
}