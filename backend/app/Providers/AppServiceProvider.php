<?php

namespace App\Providers;

use App\Console\Commands\AdminMakeCommand;
use App\Console\Commands\ProductSeedCommand;
use App\Models\PersonalAccessToken;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Sanctum::usePersonalAccessTokenModel(PersonalAccessToken::class);

        if ($this->app->runningInConsole()) {
            $this->commands([
                ProductSeedCommand::class,
                AdminMakeCommand::class,
            ]);
        }
    }
}
