<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Str;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    private static bool $migrated = false;

    protected function setUp(): void
    {
        parent::setUp();

        $connection = config('database.default');
        $database = config('database.connections.'.$connection.'.database');

        if (! $database || ! Str::endsWith((string) $database, ['_test', '_test.sqlite'])) {
            throw new RuntimeException(
                'Tests must run against a database whose name ends in "_test". '
                .'Current database: '.var_export($database, true)
            );
        }

        if ($connection === 'sqlite' && ! self::$migrated) {
            $path = $database;
            if (! str_starts_with($path, '/') && ! preg_match('/^[A-Za-z]:[\\\\\\/]/', $path)) {
                $path = base_path($path);
            }

            if (! is_file($path)) {
                touch($path);
            }

            $this->artisan('migrate:fresh', ['--force' => true]);
            self::$migrated = true;
        }
    }
}
