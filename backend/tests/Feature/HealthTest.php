<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_health_endpoint_reports_mongodb_status(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertJsonStructure([
            'status',
            'services' => [
                'mongodb' => [
                    'ok',
                ],
            ],
        ]);

        $this->assertContains($response->status(), [200, 503]);
        $this->assertIsBool($response->json('services.mongodb.ok'));
    }
}
