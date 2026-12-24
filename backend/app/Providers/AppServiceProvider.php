<?php

namespace App\Providers;

use App\Console\Commands\AdminMakeCommand;
use App\Console\Commands\ProductSeedCommand;
use Illuminate\Support\ServiceProvider;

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
        if ($this->app->runningInConsole()) {
            $this->commands([
                ProductSeedCommand::class,
                AdminMakeCommand::class,
            ]);
        }
    }
}
