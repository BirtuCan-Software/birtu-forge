<?php

namespace App\Http\Controllers;

use App\Http\Resources\ResourceItemResource;
use App\Models\Proposal;
use App\Models\ProposalResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProposalResourceController extends Controller
{
    public function store(Request $request, string $proposalId): JsonResponse
    {
        $proposal = Proposal::find($proposalId);
        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }
        if ($request->user()->role !== 'admin' && $proposal->owner_id !== $request->user()->id) {
            return response()->json(['message' => 'You cannot modify this proposal.'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'url' => 'required|string|max:2048',
            'type' => 'nullable|in:document,repo,paper,video,article',
            'notes' => 'nullable|string',
        ]);

        $resource = ProposalResource::create([
            'id' => 'res_'.now()->timestamp.'_'.Str::random(3),
            'proposal_id' => $proposalId,
            'title' => $validated['title'],
            'url' => $validated['url'],
            'type' => $validated['type'] ?? 'paper',
            'notes' => $validated['notes'] ?? '',
        ]);

        return response()->json(new ResourceItemResource($resource), 201);
    }

    public function update(Request $request, string $proposalId, string $resourceId): JsonResponse
    {
        $resource = ProposalResource::where('proposal_id', $proposalId)->where('id', $resourceId)->first();

        if (!$resource) {
            return response()->json(['message' => 'Resource not found'], 404);
        }
        if ($request->user()->role !== 'admin' && $resource->proposal->owner_id !== $request->user()->id) {
            return response()->json(['message' => 'You cannot modify this resource.'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'url' => 'sometimes|string|max:2048',
            'type' => 'sometimes|in:document,repo,paper,video,article',
            'notes' => 'sometimes|nullable|string',
        ]);

        $resource->update($validated);

        return response()->json(new ResourceItemResource($resource));
    }

    public function destroy(Request $request, string $proposalId, string $resourceId): JsonResponse
    {
        $resource = ProposalResource::where('proposal_id', $proposalId)->where('id', $resourceId)->first();

        if (!$resource) {
            return response()->json(['message' => 'Resource not found'], 404);
        }
        if ($request->user()->role !== 'admin' && $resource->proposal->owner_id !== $request->user()->id) {
            return response()->json(['message' => 'You cannot delete this resource.'], 403);
        }

        $resource->delete();

        return response()->json(['message' => 'Resource deleted successfully']);
    }
}
