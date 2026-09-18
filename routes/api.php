<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CampaignController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\ContactImportController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Webhooks\SmsWebhookController;
use App\Services\SMS\SmsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Authentication Routes
|--------------------------------------------------------------------------
|
| These routes are accessible without authentication.
|
| POST /api/register
| POST /api/login
|
*/

Route::post('/register', [
    AuthController::class,
    'register',
]);

Route::post('/login', [
    AuthController::class,
    'login',
]);


/*
|--------------------------------------------------------------------------
| Mocean SMS Delivery Webhook
|--------------------------------------------------------------------------
|
| Mocean uses this endpoint to send Delivery Reports (DLR)
| after an SMS has been processed.
|
| IMPORTANT:
| This route must NOT use auth:sanctum because Mocean
| cannot provide our application's Sanctum token.
|
| PUT /api/webhooks/mocean/delivery
|
*/

Route::put('/webhooks/mocean/delivery', [
    SmsWebhookController::class,
    'deliveryReport',
]);


/*
|--------------------------------------------------------------------------
| Protected API Routes
|--------------------------------------------------------------------------
|
| All routes inside this group require a valid Sanctum token.
|
*/

Route::middleware('auth:sanctum')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Authentication
    |--------------------------------------------------------------------------
    |
    | Get the currently authenticated user.
    | Logout the current user and revoke its token.
    |
    */

    Route::get('/user', [
        AuthController::class,
        'user',
    ]);

    Route::post('/logout', [
        AuthController::class,
        'logout',
    ]);


    /*
    |--------------------------------------------------------------------------
    | Contacts
    |--------------------------------------------------------------------------
    |
    | Manage contacts belonging to the authenticated user.
    |
    | GET    /api/contacts
    | POST   /api/contacts
    | GET    /api/contacts/{contact}
    | PUT    /api/contacts/{contact}
    | PATCH  /api/contacts/{contact}
    | DELETE /api/contacts/{contact}
    |
    */

    Route::apiResource(
        'contacts',
        ContactController::class
    );


    /*
    |--------------------------------------------------------------------------
    | Contact Import
    |--------------------------------------------------------------------------
    |
    | Import contacts from CSV / Excel files
    | and manage imported contact batches.
    |
    | GET    /api/contact-imports
    | POST   /api/contact-imports
    | GET    /api/contact-imports/{id}
    | DELETE /api/contact-imports/{id}
    |
    */

    Route::get('/contact-imports', [
        ContactImportController::class,
        'index',
    ]);

    Route::post('/contact-imports', [
        ContactImportController::class,
        'store',
    ]);

    Route::get('/contact-imports/{id}', [
        ContactImportController::class,
        'show',
    ]);

    Route::delete('/contact-imports/{id}', [
        ContactImportController::class,
        'destroy',
    ]);


    /*
    |--------------------------------------------------------------------------
    | SMS Test
    |--------------------------------------------------------------------------
    |
    | This endpoint is used to test the SMS provider directly.
    |
    | Flow:
    |
    | API Request
    |     ↓
    | SmsService
    |     ↓
    | SmsProviderInterface
    |     ↓
    | MoceanProvider
    |     ↓
    | Mocean SMS API
    |
    | POST /api/sms/test
    |
    */

    Route::post('/sms/test', function (
        Request $request,
        SmsService $smsService
    ) {
        $validated = $request->validate([
            'to' => [
                'required',
                'string',
            ],

            'message' => [
                'required',
                'string',
                'max:1600',
            ],
        ]);

        $result = $smsService->send(
            auth()->id(),
            $validated['to'],
            $validated['message']
        );

        return response()->json([
            'success' => true,
            'data' => $result,
        ]);
    });


    /*
    |--------------------------------------------------------------------------
    | SMS Campaigns
    |--------------------------------------------------------------------------
    |
    | Create and manage SMS campaigns.
    |
    | Campaign CRUD:
    |
    | GET    /api/campaigns
    | POST   /api/campaigns
    | GET    /api/campaigns/{campaign}
    | PUT    /api/campaigns/{campaign}
    | PATCH  /api/campaigns/{campaign}
    | DELETE /api/campaigns/{campaign}
    |
    | Send Campaign:
    |
    | POST /api/campaigns/{campaign}/send
    |
    */

    Route::apiResource(
        'campaigns',
        CampaignController::class
    );

    Route::post('/campaigns/{campaign}/send', [
        CampaignController::class,
        'send',
    ]);


    /*
    |--------------------------------------------------------------------------
    | SMS Messages
    |--------------------------------------------------------------------------
    |
    | View and manage individual SMS messages.
    |
    | GET  /api/messages
    | GET  /api/messages/{id}
    |
    | Retry failed message:
    |
    | POST /api/messages/{id}/retry
    |
    | Cancel message:
    |
    | POST /api/messages/{id}/cancel
    |
    */

    Route::get('/messages', [
        MessageController::class,
        'index',
    ]);

    Route::get('/messages/{id}', [
        MessageController::class,
        'show',
    ]);

    Route::post('/messages/{id}/retry', [
        MessageController::class,
        'retry',
    ]);

    Route::post('/messages/{id}/cancel', [
        MessageController::class,
        'cancel',
    ]);


    /*
    |--------------------------------------------------------------------------
    | SMS Reports
    |--------------------------------------------------------------------------
    |
    | Dashboard and reporting endpoints.
    |
    | GET /api/reports/dashboard
    | GET /api/reports/messages/sent
    | GET /api/reports/messages/failed
    | GET /api/reports/campaigns/{id}
    |
    */

    Route::get('/reports/dashboard', [
        ReportController::class,
        'dashboard',
    ]);

    Route::get('/reports/messages/sent', [
        ReportController::class,
        'sent',
    ]);

    Route::get('/reports/messages/failed', [
        ReportController::class,
        'failed',
    ]);

    Route::get('/reports/campaigns/{id}', [
        ReportController::class,
        'campaign',
    ]);
});

