<?php

namespace App\Providers;

use App\Services\SMS\FakeSmsProvider;
use App\Services\SMS\MoceanProvider;
use App\Services\SMS\RammProvider;
use App\Services\SMS\SmsProviderInterface;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(
            SmsProviderInterface::class,
            function () {
                $provider = config('services.sms.provider', 'ramm');

                return match ($provider) {
                    'ramm' => app(RammProvider::class),
                    'fake' => app(FakeSmsProvider::class),
                    'mocean' => app(MoceanProvider::class),

                    default => throw new InvalidArgumentException(
                        "Unsupported SMS provider: {$provider}"
                    ),
                };
            }
        );
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);
    }
}

