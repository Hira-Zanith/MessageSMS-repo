<?php

<<<<<<< HEAD
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CampaignController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\ContactImportController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\ReportController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Authentication
|--------------------------------------------------------------------------
*/

Route::post('/register', [
    AuthController::class,
    'register'
]);

Route::post('/login', [
    AuthController::class,
    'login'
]);


/*
|--------------------------------------------------------------------------
| Protected API
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Authentication
    |--------------------------------------------------------------------------
    */

    Route::get('/user', [
        AuthController::class,
        'user'
    ]);

    Route::post('/logout', [
        AuthController::class,
        'logout'
    ]);


    /*
    |--------------------------------------------------------------------------
    | Contacts
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'contacts',
        ContactController::class
    );


    /*
    |--------------------------------------------------------------------------
    | Contact Import
    |--------------------------------------------------------------------------
    */

    Route::get('/contact-imports', [
        ContactImportController::class,
        'index'
    ]);

    Route::post('/contact-imports', [
        ContactImportController::class,
        'store'
    ]);

    Route::get('/contact-imports/{id}', [
        ContactImportController::class,
        'show'
    ]);

    Route::delete('/contact-imports/{id}', [
        ContactImportController::class,
        'destroy'
    ]);


    /*
    |--------------------------------------------------------------------------
    | Campaigns
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'campaigns',
        CampaignController::class
    );

    Route::post('/campaigns/{campaign}/send', [
        CampaignController::class,
        'send'
    ]);


    /*
    |--------------------------------------------------------------------------
    | SMS Messages
    |--------------------------------------------------------------------------
    */

    Route::get('/messages', [
        MessageController::class,
        'index'
    ]);

    Route::get('/messages/{id}', [
        MessageController::class,
        'show'
    ]);

    Route::post('/messages/{id}/retry', [
        MessageController::class,
        'retry'
    ]);

    Route::post('/messages/{id}/cancel', [
        MessageController::class,
        'cancel'
    ]);


    /*
    |--------------------------------------------------------------------------
    | Reports
    |--------------------------------------------------------------------------
    */

    Route::get('/reports/dashboard', [
        ReportController::class,
        'dashboard'
    ]);

    Route::get('/reports/messages/sent', [
        ReportController::class,
        'sent'
    ]);

    Route::get('/reports/messages/failed', [
        ReportController::class,
        'failed'
    ]);

    Route::get('/reports/campaigns/{id}', [
        ReportController::class,
        'campaign'
    ]);
});
=======
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ContactController;

Route::apiResource('contacts', ContactController::class);
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
