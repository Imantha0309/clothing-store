<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

class ExampleTest extends TestCase
{
    public function test_basic_php_runtime(): void
    {
        $this->assertSame('backend', basename(dirname(__DIR__, 2)));
    }
}
