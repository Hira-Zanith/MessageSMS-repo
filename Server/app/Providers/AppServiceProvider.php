<?php

namespace App\Providers;

use App\Services\SMS\MoceanProvider;
use App\Services\SMS\SmsProviderInterface;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * This method is used to register services and
     * dependency bindings into Laravel's service container.
     */
    public function register(): void
    {
        /*
        |--------------------------------------------------------------------------
        | SMS Provider Binding
        |--------------------------------------------------------------------------
        |
        | Whenever the application requests SmsProviderInterface,
        | Laravel will automatically provide MoceanProvider.
        |
        | Flow:
        |
        | SmsService
        |     ↓
        | SmsProviderInterface
        |     ↓
        | MoceanProvider
        |     ↓
        | Mocean SMS API
        |
        */

        $this->app->bind(
            SmsProviderInterface::class,
            MoceanProvider::class
        );
    }

    /**
     * Bootstrap any application services.
     *
     * This method runs after all services have been registered.
     */
    public function boot(): void
    {
        /*
        |--------------------------------------------------------------------------
        | Application Bootstrap
        |--------------------------------------------------------------------------
        |
        | Put application-wide bootstrapping logic here when needed.
        |
        */
    }
}

