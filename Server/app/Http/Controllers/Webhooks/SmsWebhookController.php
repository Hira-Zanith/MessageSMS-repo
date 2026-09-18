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
        $data = $request->all();

        Log::info('Mocean Delivery Report', $data);

        $providerMessageId = $request->input('mocean-msgid');
        $deliveryStatus = $request->input('mocean-dlr-status');
        $errorCode = $request->input('mocean-error-code');

        Log::info('Mocean SMS Data', [
            'provider_message_id' => $providerMessageId,
            'delivery_status' => $deliveryStatus,
            'error_code' => $errorCode,
        ]);

        // Find SMS message by Mocean message ID
        $smsMessage = SmsMessage::where(
            'provider_message_id',
            $providerMessageId
        )->first();

        Log::info('Mocean SMS Lookup', [
            'provider_message_id' => $providerMessageId,
            'found' => $smsMessage ? true : false,
            'sms_message_id' => $smsMessage?->id,
        ]);

        // Message ID not found
        if (!$smsMessage) {
            Log::warning('SMS message not found', [
                'provider_message_id' => $providerMessageId,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'SMS message not found.',
            ], Response::HTTP_NOT_FOUND);
        }

        // Map Mocean delivery status
        $status = match ((string) $deliveryStatus) {
            '1' => 'delivered',
            '2' => 'failed',
            '3' => 'expired',
            default => $smsMessage->status,
        };

        // Update SMS message
        $smsMessage->update([
            'status' => $status,
            'error_code' => $errorCode ?: null,
            'delivered_at' => $status === 'delivered'
                ? now()
                : null,
        ]);

        Log::info('SMS message updated', [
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