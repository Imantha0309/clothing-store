<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;

class AdminAuditLogController extends Controller
{
    public function index(): JsonResponse
    {
        $logs = AuditLog::query()->orderBy('created_at', 'desc')->limit(100)->get();

        return response()->json(['data' => $logs]);
    }
}
