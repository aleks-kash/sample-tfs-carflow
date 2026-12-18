<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

/**
 * Registers application services and API rate limiters.
 */
class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services and configure the `api` rate limiter.
     *
     * @return void
     */
    public function boot(): void
    {
        RateLimiter::for('api', static function (Request $o_request): Limit {
            return Limit::perMinute(120)->by($o_request->ip() ?? 'global');
        });
    }
}
