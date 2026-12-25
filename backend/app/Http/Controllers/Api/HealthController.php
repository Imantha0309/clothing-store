<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        try {
            // Verify database connection is working
            DB::connection()->getPdo();
            $healthy = true;
        } catch (\Throwable) {
            $healthy = false;
        }

        return response()->json([
            'status' => $healthy ? 'ok' : 'degraded',
            'services' => [
                'database' => ['ok' => $healthy],
            ],
        ], $healthy ? 200 : 503);
    }
}
