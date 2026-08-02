<?php

namespace App\Http\Controllers;

use App\Http\Resources\DeliverableResource;
use App\Models\Deliverable;
use App\Models\DeliverableVersion;
use App\Models\Proposal;
use App\Services\AuditLogService;
use App\Services\UploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DeliverableController extends Controller
{
    private function canManage(Request $request, Proposal $proposal): bool
    {
        return $request->user()->role === 'admin' || $proposal->owner_id === $request->user()->id;
    }

    public function index(Request $request): JsonResponse
    {
        $query = Deliverable::with(['proposal.owner', 'versions']);

        $activeTab = $request->input('activeTab', 'all');

        if ($activeTab === 'due_soon') {
            $now = now()->toDateString();
            $future = now()->addDays(14)->toDateString();
            $query->whereBetween('due_date', [$now, $future]);
        } elseif ($activeTab === 'overdue') {
            $query->where('status', 'overdue');
        } elseif ($activeTab === 'submitted') {
            $query->where('status', 'submitted');
        } elseif ($activeTab === 'accepted') {
            $query->where('status', 'accepted');
        }

        $limit = min(100, max(1, $request->integer('limit', 5)));
        $deliverables = $query->orderBy('due_date', 'asc')->paginate($limit);

        return response()->json([
            'data' => DeliverableResource::collection($deliverables->items()),
            'total' => $deliverables->total(),
            'page' => $deliverables->currentPage(),
            'limit' => $deliverables->perPage(),
            'totalPages' => $deliverables->lastPage(),
        ]);
    }

    public function store(Request $request, string $proposalId): JsonResponse
    {
        $proposal = Proposal::find($proposalId);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }
        if (!$this->canManage($request, $proposal)) {
            return response()->json(['message' => 'You cannot modify this proposal.'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'type' => 'nullable|in:presentation_slides,written_document,audio_recording,code_repository,working_prototype,cheat_sheet,performance_benchmark,other',
            'requirement' => 'nullable|in:mandatory,optional',
            'description' => 'nullable|string',
            'dueDate' => 'required|date',
            'status' => 'nullable|in:not_started,in_progress,submitted,accepted,changes_requested,overdue',
        ]);

        $nextId = 'DLV-'.now()->year.'-'.Str::upper(Str::random(8));

        $deliverable = Deliverable::create([
            'id' => $nextId,
            'proposal_id' => $proposal->id,
            'title' => $validated['title'],
            'type' => $validated['type'] ?? 'written_document',
            'requirement' => $validated['requirement'] ?? 'mandatory',
            'description' => $validated['description'] ?? '',
            'due_date' => $validated['dueDate'],
            'status' => $validated['status'] ?? 'not_started',
        ]);

        $deliverable->load(['proposal.owner', 'versions']);

        return response()->json(new DeliverableResource($deliverable), 201);
    }

    public function update(Request $request, string $proposalId, string $deliverableId): JsonResponse
    {
        $deliverable = Deliverable::where('proposal_id', $proposalId)->where('id', $deliverableId)->first();

        if (!$deliverable) {
            return response()->json(['message' => 'Deliverable not found'], 404);
        }
        if (!$this->canManage($request, $deliverable->proposal)) {
            return response()->json(['message' => 'You cannot modify this deliverable.'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:presentation_slides,written_document,audio_recording,code_repository,working_prototype,cheat_sheet,performance_benchmark,other',
            'requirement' => 'sometimes|in:mandatory,optional',
            'description' => 'sometimes|nullable|string',
            'dueDate' => 'sometimes|date',
            'status' => 'sometimes|in:not_started,in_progress,submitted,accepted,changes_requested,overdue',
            'reviewerNotes' => 'sometimes|nullable|string',
        ]);

        $updateData = [];
        if (isset($validated['title'])) $updateData['title'] = $validated['title'];
        if (isset($validated['type'])) $updateData['type'] = $validated['type'];
        if (isset($validated['requirement'])) $updateData['requirement'] = $validated['requirement'];
        if (array_key_exists('description', $validated)) $updateData['description'] = $validated['description'];
        if (isset($validated['dueDate'])) $updateData['due_date'] = $validated['dueDate'];
        if (isset($validated['status'])) $updateData['status'] = $validated['status'];
        if (array_key_exists('reviewerNotes', $validated)) $updateData['reviewer_notes'] = $validated['reviewerNotes'];

        $deliverable->update($updateData);

        $deliverable->load(['proposal.owner', 'versions']);

        return response()->json(new DeliverableResource($deliverable));
    }

    public function destroy(Request $request, string $proposalId, string $deliverableId): JsonResponse
    {
        $deliverable = Deliverable::where('proposal_id', $proposalId)->where('id', $deliverableId)->first();

        if (!$deliverable) {
            return response()->json(['message' => 'Deliverable not found'], 404);
        }
        if (!$this->canManage($request, $deliverable->proposal)) {
            return response()->json(['message' => 'You cannot delete this deliverable.'], 403);
        }

        $deliverable->delete();

        return response()->json(['message' => 'Deliverable deleted successfully']);
    }

    public function submitArtifact(Request $request, string $deliverableId, UploadService $uploads): JsonResponse
    {
        $deliverable = Deliverable::find($deliverableId);

        if (!$deliverable) {
            return response()->json(['message' => 'Deliverable not found'], 404);
        }
        if (!$this->canManage($request, $deliverable->proposal)) {
            return response()->json(['message' => 'You cannot submit this deliverable.'], 403);
        }

        $validated = $request->validate([
            'fileUrl' => 'required_without:file|nullable|url|max:2048',
            'file' => 'required_without:fileUrl|nullable|file|mimes:pdf,zip,doc,docx,ppt,pptx,xls,xlsx,txt,csv,png,jpg,jpeg,gif,webp,mp3,wav,mp4,webm|max:'.config('filesystems.upload_max_kb'),
            'notes' => 'nullable|string',
        ]);

        $versionCount = $deliverable->versions()->count() + 1;
        $versionNumber = number_format($versionCount, 1);

        $version = DeliverableVersion::create([
            'deliverable_id' => $deliverable->id,
            'version' => $versionNumber,
            'file_url' => $request->hasFile('file')
                ? $uploads->store($request->file('file'), 'artifacts')
                : $validated['fileUrl'],
            'notes' => $validated['notes'] ?? '',
            'submitted_at' => now(),
        ]);

        $deliverable->update(['status' => 'submitted']);

        AuditLogService::log(
            $request->user(),
            'ARTIFACT_SUBMITTED',
            'Deliverable',
            $deliverable->id,
            $deliverable->title,
            "Version {$versionNumber} artifact submitted for deliverable {$deliverable->id}"
        );

        $deliverable->load(['proposal.owner', 'versions']);

        return response()->json(new DeliverableResource($deliverable));
    }
}
