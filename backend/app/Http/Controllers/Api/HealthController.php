<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use MongoDB\Laravel\Connection;
use RuntimeException;
use Throwable;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $mongo = [
            'ok' => false,
        ];

        try {
            $connection = DB::connection('mongodb');
            if (! $connection instanceof Connection) {
                throw new RuntimeException('Expected MongoDB connection.');
            }

            $result = $connection->getMongoDB()->command(['ping' => 1]);
            $first = $result->toArray()[0] ?? null;
            $mongo['ok'] = (bool) ($first['ok'] ?? false);
        } catch (Throwable $exception) {
            $mongo['error'] = $exception->getMessage();
        }

        $healthy = $mongo['ok'] === true;

        return response()->json([
            'status' => $healthy ? 'ok' : 'degraded',
            'services' => [
                'mongodb' => $mongo,
            ],
        ], $healthy ? 200 : 503);
    }
}
