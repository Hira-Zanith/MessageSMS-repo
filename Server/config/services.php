<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */
    'sms' => [
        'provider' => env('SMS_PROVIDER', 'ramm'),
        'from' => env('SMS_FROM', 'ramm_od'),
    ],

    'ramm' => [
        'login' => env('RAMM_LOGIN'),
        'api_key' => env('RAMM_API_KEY'),
        'host' => env('RAMM_HOST'),
        'sms_endpoint' => env('RAMM_SMS_ENDPOINT'),
        'status_endpoint' => env('RAMM_STATUS_ENDPOINT'),
        'from' => env('RAMM_FROM', 'ramm_od'),
    ],

    // 'mocean' => [
    //     'api_token' => env('MOCEAN_API_TOKEN'),
    //     'from' => env('MOCEAN_FROM', 'MOCEAN'),
    //     'url' => 'https://rest.moceanapi.com/rest/2/sms',
    //     'dlr_url' => env('MOCEAN_DLR_URL'),
    // ],

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];
