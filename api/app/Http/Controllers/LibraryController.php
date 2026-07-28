<?php

namespace App\Http\Controllers;

use App\Http\Resources\LibraryItemResource;
use App\Models\Deliverable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LibraryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Deliverable::with(['proposal.owner']);

        if ($request->has('category') && $request->category !== 'all') {
            $query->whereHas('proposal', function ($p) use ($request) {
                $p->where('category', $request->category);
            });
        }

        if ($request->has('difficulty') && $request->difficulty !== 'all') {
            $query->whereHas('proposal', function ($p) use ($request) {
                $p->where('difficulty', $request->difficulty);
            });
        }

        if ($request->filled('searchQuery')) {
            $q = strtolower(trim($request->searchQuery));
            $query->where(function ($sub) use ($q) {
                $sub->whereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
                    ->orWhereHas('proposal', function ($p) use ($q) {
                        $p->whereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
                          ->orWhereHas('owner', function ($u) use ($q) {
                              $u->whereRaw('LOWER(name) LIKE ?', ["%{$q}%"]);
                          });
                    });
            });
        }

        $limit = min(100, max(1, $request->integer('limit', 6)));
        $items = $query->orderBy('due_date', 'desc')->paginate($limit);

        return response()->json([
            'data' => LibraryItemResource::collection($items->items()),
            'total' => $items->total(),
            'page' => $items->currentPage(),
            'limit' => $items->perPage(),
            'totalPages' => $items->lastPage(),
        ]);
    }
}
