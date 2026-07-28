<?php

namespace App\Http\Controllers;

use App\Http\Resources\AuditLogResource;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = AuditLog::with('actor');

        if ($request->filled('searchQuery')) {
            $q = strtolower(trim($request->searchQuery));
            $query->where(function ($sub) use ($q) {
                $sub->whereRaw('LOWER(action) LIKE ?', ["%{$q}%"])
                    ->orWhereRaw('LOWER(summary) LIKE ?', ["%{$q}%"])
                    ->orWhereRaw('LOWER(entity_id) LIKE ?', ["%{$q}%"])
                    ->orWhereHas('actor', function ($u) use ($q) {
                        $u->whereRaw('LOWER(name) LIKE ?', ["%{$q}%"]);
                    });
            });
        }

        $limit = min(100, max(1, $request->integer('limit', 10)));
        $logs = $query->orderBy('timestamp', 'desc')->paginate($limit);

        return response()->json([
            'data' => AuditLogResource::collection($logs->items()),
            'total' => $logs->total(),
            'page' => $logs->currentPage(),
            'limit' => $logs->perPage(),
            'totalPages' => $logs->lastPage(),
        ]);
    }
}
