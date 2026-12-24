<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Str;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $database = config('database.connections.'.config('database.default').'.database');

        if (! $database || ! Str::endsWith($database, '_test')) {
            throw new RuntimeException(
                'Tests must run against a database whose name ends in "_test". '
                .'Current database: '.var_export($database, true)
            );
        }
    }
}
