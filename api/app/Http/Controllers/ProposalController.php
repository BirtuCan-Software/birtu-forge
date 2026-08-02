<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProposalResource;
use App\Models\Proposal;
use App\Models\User;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProposalController extends Controller
{
    private function canManage(Request $request, Proposal $proposal): bool
    {
        return $request->user()->role === 'admin' || $proposal->owner_id === $request->user()->id;
    }

    public function index(Request $request): JsonResponse
    {
        $query = Proposal::query()
            ->select([
                'id', 'title', 'owner_id', 'reviewer_id', 'category', 'difficulty',
                'tags', 'status', 'target_completion_date', 'progress_percent',
                'deletion_request', 'submitted_at', 'created_at', 'updated_at',
            ])
            ->with(['owner', 'reviewer', 'deliverables']);

        if ($request->has('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('difficulty') && $request->difficulty !== 'all') {
            $query->where('difficulty', $request->difficulty);
        }

        if ($request->has('ownerId') && $request->ownerId !== 'all') {
            $query->where('owner_id', $request->ownerId);
        }

        if ($request->filled('searchQuery')) {
            $q = strtolower(trim($request->searchQuery));
            $query->where(function ($sub) use ($q) {
                $sub->whereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
                    ->orWhereRaw('LOWER(id) LIKE ?', ["%{$q}%"])
                    ->orWhereHas('owner', function ($u) use ($q) {
                        $u->whereRaw('LOWER(name) LIKE ?', ["%{$q}%"]);
                    });
            });
        }

        $limit = min(100, max(1, $request->integer('limit', 10)));
        $proposals = $query->orderBy('created_at', 'desc')->paginate($limit);

        return response()->json([
            'data' => ProposalResource::collection($proposals->items()),
            'total' => $proposals->total(),
            'page' => $proposals->currentPage(),
            'limit' => $proposals->perPage(),
            'totalPages' => $proposals->lastPage(),
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $proposal = Proposal::with(['owner', 'reviewer', 'resources', 'deliverables.versions'])->find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }

        return response()->json(new ProposalResource($proposal));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:160',
            'category' => 'required|string',
            'difficulty' => 'nullable|in:introductory,intermediate,advanced,expert',
            'tags' => 'nullable|array',
            'problemStatement' => 'required|string',
            'expectedOutcomes' => 'nullable|array',
            'scope' => 'required|string',
            'outOfScope' => 'nullable|string',
            'timeEstimate' => 'nullable|string',
            'targetCompletionDate' => 'required|date',
            'presentationDurationMinutes' => 'nullable|integer',
            'reviewerId' => 'nullable|exists:users,id',
            'status' => 'nullable|string',
            'resources' => 'nullable|array',
            'resources.*.title' => 'required|string|max:255',
            'resources.*.url' => 'required|url|max:2048',
            'resources.*.type' => 'required|in:document,repo,paper,video,article',
            'resources.*.notes' => 'nullable|string',
            'deliverables' => 'nullable|array',
            'deliverables.*.title' => 'required|string|max:255',
            'deliverables.*.type' => 'required|in:presentation_slides,written_document,audio_recording,code_repository,working_prototype,cheat_sheet,performance_benchmark,other',
            'deliverables.*.requirement' => 'required|in:mandatory,optional',
            'deliverables.*.description' => 'nullable|string',
            'deliverables.*.dueDate' => 'nullable|date',
            'deliverables.*.status' => 'nullable|in:not_started,in_progress,submitted,accepted,changes_requested,overdue',
        ]);

        $user = $request->user();
        $newId = 'PROP-'.now()->year.'-'.Str::upper(Str::random(8));

        $proposal = Proposal::create([
            'id' => $newId,
            'title' => $validated['title'],
            'owner_id' => $user->id,
            'reviewer_id' => $validated['reviewerId'] ?? null,
            'category' => $validated['category'],
            'difficulty' => $validated['difficulty'] ?? 'intermediate',
            'tags' => $validated['tags'] ?? ['Technical'],
            'status' => $validated['status'] ?? 'draft',
            'problem_statement' => $validated['problemStatement'],
            'expected_outcomes' => $validated['expectedOutcomes'] ?? [],
            'scope' => $validated['scope'],
            'out_of_scope' => $validated['outOfScope'] ?? null,
            'time_estimate' => $validated['timeEstimate'] ?? '20 hours',
            'target_completion_date' => $validated['targetCompletionDate'],
            'presentation_duration_minutes' => $validated['presentationDurationMinutes'] ?? 30,
            'progress_percent' => 0,
            'extension_state' => [
                'used' => 0,
                'maxAllowed' => 1,
                'status' => 'none',
                'originalDeadline' => $validated['targetCompletionDate'],
                'currentDeadline' => $validated['targetCompletionDate'],
            ],
            'submitted_at' => ($validated['status'] ?? '') === 'pending_review' ? now() : null,
        ]);

        foreach ($validated['resources'] ?? [] as $resource) {
            $proposal->resources()->create([
                'id' => 'res_'.Str::ulid(),
                'title' => $resource['title'],
                'url' => $resource['url'],
                'type' => $resource['type'],
                'notes' => $resource['notes'] ?? null,
            ]);
        }

        foreach ($validated['deliverables'] ?? [] as $deliverable) {
            $proposal->deliverables()->create([
                'id' => 'DLV-'.now()->year.'-'.Str::upper(Str::random(8)),
                'title' => $deliverable['title'],
                'type' => $deliverable['type'],
                'requirement' => $deliverable['requirement'],
                'description' => $deliverable['description'] ?? null,
                'due_date' => $deliverable['dueDate'] ?? $validated['targetCompletionDate'],
                'status' => $deliverable['status'] ?? 'not_started',
            ]);
        }

        AuditLogService::log(
            $user,
            'PROPOSAL_CREATED',
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Created research proposal {$proposal->id}"
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal), 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }
        if (!$this->canManage($request, $proposal)) {
            return response()->json(['message' => 'You cannot update this proposal.'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:160',
            'category' => 'sometimes|string',
            'difficulty' => 'sometimes|in:introductory,intermediate,advanced,expert',
            'tags' => 'sometimes|array',
            'problemStatement' => 'sometimes|string',
            'expectedOutcomes' => 'sometimes|array',
            'scope' => 'sometimes|string',
            'outOfScope' => 'sometimes|nullable|string',
            'timeEstimate' => 'sometimes|string',
            'targetCompletionDate' => 'sometimes|date',
            'presentationDurationMinutes' => 'sometimes|integer',
            'progressPercent' => 'sometimes|integer|min:0|max:100',
            'reviewer' => 'sometimes|nullable',
            'auditHistory' => 'sometimes|array',
            'resources' => 'sometimes|array',
            'resources.*.id' => 'nullable|string',
            'resources.*.title' => 'required|string|max:255',
            'resources.*.url' => 'required|string',
            'resources.*.type' => 'required|in:document,repo,paper,video,article',
            'resources.*.notes' => 'nullable|string',
            'deliverables' => 'sometimes|array',
            'deliverables.*.id' => 'nullable|string',
            'deliverables.*.title' => 'required|string|max:255',
            'deliverables.*.type' => 'required|in:presentation_slides,written_document,audio_recording,code_repository,working_prototype,cheat_sheet,performance_benchmark,other',
            'deliverables.*.requirement' => 'required|in:mandatory,optional',
            'deliverables.*.description' => 'nullable|string',
            'deliverables.*.dueDate' => 'required|date',
            'deliverables.*.status' => 'required|in:not_started,in_progress,submitted,accepted,changes_requested,overdue',
        ]);

        $updateData = [];
        if (isset($validated['title'])) $updateData['title'] = $validated['title'];
        if (isset($validated['category'])) $updateData['category'] = $validated['category'];
        if (isset($validated['difficulty'])) $updateData['difficulty'] = $validated['difficulty'];
        if (isset($validated['tags'])) $updateData['tags'] = $validated['tags'];
        if (isset($validated['problemStatement'])) $updateData['problem_statement'] = $validated['problemStatement'];
        if (isset($validated['expectedOutcomes'])) $updateData['expected_outcomes'] = $validated['expectedOutcomes'];
        if (isset($validated['scope'])) $updateData['scope'] = $validated['scope'];
        if (array_key_exists('outOfScope', $validated)) $updateData['out_of_scope'] = $validated['outOfScope'];
        if (isset($validated['timeEstimate'])) $updateData['time_estimate'] = $validated['timeEstimate'];
        if (isset($validated['targetCompletionDate'])) $updateData['target_completion_date'] = $validated['targetCompletionDate'];
        if (isset($validated['presentationDurationMinutes'])) $updateData['presentation_duration_minutes'] = $validated['presentationDurationMinutes'];
        if (isset($validated['progressPercent'])) $updateData['progress_percent'] = $validated['progressPercent'];
        if (isset($validated['auditHistory'])) $updateData['activity_history'] = $validated['auditHistory'];

        if (isset($validated['reviewer']['id'])) {
            $updateData['reviewer_id'] = $validated['reviewer']['id'];
        }

        DB::transaction(function () use ($proposal, $updateData, $validated) {
            $proposal->update($updateData);

            if (array_key_exists('resources', $validated)) {
                $resourceIds = [];
                foreach ($validated['resources'] as $resource) {
                    $resourceId = $resource['id'] ?? 'res_'.Str::ulid();
                    $resourceIds[] = $resourceId;
                    $proposal->resources()->updateOrCreate(
                        ['id' => $resourceId],
                        [
                            'title' => $resource['title'],
                            'url' => $resource['url'],
                            'type' => $resource['type'],
                            'notes' => $resource['notes'] ?? null,
                        ]
                    );
                }
                $staleResources = $proposal->resources();
                if (count($resourceIds) > 0) {
                    $staleResources->whereNotIn('id', $resourceIds);
                }
                $staleResources->delete();
            }

            if (array_key_exists('deliverables', $validated)) {
                $deliverableIds = [];
                foreach ($validated['deliverables'] as $deliverable) {
                    $deliverableId = $deliverable['id'] ?? 'DLV-'.now()->year.'-'.Str::upper(Str::random(8));
                    $deliverableIds[] = $deliverableId;
                    $proposal->deliverables()->updateOrCreate(
                        ['id' => $deliverableId],
                        [
                            'title' => $deliverable['title'],
                            'type' => $deliverable['type'],
                            'requirement' => $deliverable['requirement'],
                            'description' => $deliverable['description'] ?? null,
                            'due_date' => $deliverable['dueDate'],
                            'status' => $deliverable['status'],
                        ]
                    );
                }
                $staleDeliverables = $proposal->deliverables();
                if (count($deliverableIds) > 0) {
                    $staleDeliverables->whereNotIn('id', $deliverableIds);
                }
                $staleDeliverables->delete();
            }
        });

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }

    public function submit(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }
        if (!$this->canManage($request, $proposal)) {
            return response()->json(['message' => 'You cannot submit this proposal.'], 403);
        }

        $proposal->update([
            'status' => 'pending_review',
            'submitted_at' => now(),
        ]);

        AuditLogService::log(
            $request->user(),
            'PROPOSAL_SUBMITTED',
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Submitted proposal {$proposal->id} for review."
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }

    public function review(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }

        $validated = $request->validate([
            'decision' => 'required|in:approved,changes_requested,rejected',
            'feedback' => 'required|string',
        ]);

        $statusMap = [
            'approved' => 'approved',
            'changes_requested' => 'changes_requested',
            'rejected' => 'rejected',
        ];

        $decision = $validated['decision'];
        $history = $proposal->review_history ?? [];

        $historyItem = [
            'id' => 'rev_'.now()->timestamp,
            'version' => count($history) + 1,
            'reviewer' => [
                'id' => $request->user()->id,
                'name' => $request->user()->name,
                'title' => $request->user()->title,
            ],
            'decision' => $decision,
            'feedback' => $validated['feedback'],
            'reviewedAt' => now()->toISOString(),
        ];

        $proposal->update([
            'status' => $statusMap[$decision],
            'review_feedback' => $validated['feedback'],
            'review_history' => array_merge($history, [$historyItem]),
        ]);

        AuditLogService::log(
            $request->user(),
            "PROPOSAL_REVIEW_".strtoupper($decision),
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Reviewer decision: {$decision}. Notes: {$validated['feedback']}"
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }

    public function startResearch(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }
        if (!$this->canManage($request, $proposal)) {
            return response()->json(['message' => 'You cannot start this proposal.'], 403);
        }

        $proposal->update(['status' => 'in_progress']);

        AuditLogService::log(
            $request->user(),
            'RESEARCH_STARTED',
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Research transitioned to in_progress for {$proposal->id}"
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }

    public function requestExtension(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }
        if (!$this->canManage($request, $proposal)) {
            return response()->json(['message' => 'You cannot extend this proposal.'], 403);
        }

        $validated = $request->validate([
            'requestedDate' => 'required|date',
            'reason' => 'required|string',
        ]);

        $ext = $proposal->extension_state ?? [
            'used' => 0,
            'maxAllowed' => 1,
            'status' => 'none',
            'originalDeadline' => $proposal->target_completion_date?->format('Y-m-d'),
            'currentDeadline' => $proposal->target_completion_date?->format('Y-m-d'),
        ];

        if (($ext['used'] ?? 0) >= ($ext['maxAllowed'] ?? 1)) {
            return response()->json(['message' => 'Extension allowance exhausted for this proposal.'], 422);
        }

        $ext['used'] = 1;
        $ext['status'] = 'approved';
        $ext['currentDeadline'] = $validated['requestedDate'];
        $ext['reason'] = $validated['reason'];
        $ext['requestedDate'] = $validated['requestedDate'];

        $proposal->update([
            'extension_state' => $ext,
            'target_completion_date' => $validated['requestedDate'],
        ]);

        AuditLogService::log(
            $request->user(),
            'EXTENSION_REQUESTED',
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Extension requested to {$validated['requestedDate']}. Reason: {$validated['reason']}"
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }

    public function adminResetExtension(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }

        $validated = $request->validate([
            'newDeadline' => 'required|date',
            'note' => 'required|string',
        ]);

        $ext = [
            'used' => 0,
            'maxAllowed' => 1,
            'status' => 'none',
            'originalDeadline' => $proposal->extension_state['originalDeadline'] ?? $proposal->target_completion_date?->format('Y-m-d'),
            'currentDeadline' => $validated['newDeadline'],
            'adminResetNote' => $validated['note'],
        ];

        $proposal->update([
            'extension_state' => $ext,
            'target_completion_date' => $validated['newDeadline'],
            'status' => $proposal->status === 'overdue' ? 'in_progress' : $proposal->status,
        ]);

        AuditLogService::log(
            $request->user(),
            'ADMIN_EXTENSION_RESET',
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Admin extension reset performed. New deadline: {$validated['newDeadline']}. Note: {$validated['note']}"
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }

    public function requestDeletion(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }
        if (!$this->canManage($request, $proposal)) {
            return response()->json(['message' => 'You cannot delete this proposal.'], 403);
        }

        $validated = $request->validate([
            'reason' => 'required|string',
        ]);

        $user = $request->user();

        $delReq = [
            'id' => 'del_req_'.now()->timestamp,
            'requestedBy' => [
                'id' => $user->id,
                'name' => $user->name,
                'title' => $user->title,
            ],
            'requestedAt' => now()->toISOString(),
            'reason' => $validated['reason'],
            'status' => 'pending',
        ];

        $history = $proposal->activity_history ?? [];
        $history[] = [
            'id' => 'act_'.now()->timestamp,
            'timestamp' => now()->toISOString(),
            'actor' => ['name' => $user->name],
            'action' => 'Deletion Requested',
            'note' => "Reason: {$validated['reason']}",
        ];

        $proposal->update([
            'deletion_request' => $delReq,
            'activity_history' => $history,
        ]);

        AuditLogService::log(
            $user,
            'PROPOSAL_DELETE_REQUESTED',
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Deletion requested for proposal {$proposal->id}. Reason: {$validated['reason']}"
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }

    public function approveDeletion(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }

        $notes = $request->input('reviewNotes', '');
        $title = $proposal->title;

        $proposal->delete();

        AuditLogService::log(
            $request->user(),
            'PROPOSAL_PERMANENTLY_DELETED',
            'Proposal',
            $id,
            $title,
            "Proposal {$id} permanently deleted by admin. Notes: {$notes}"
        );

        return response()->json([
            'message' => "Proposal {$id} and associated assets permanently deleted.",
        ]);
    }

    public function rejectDeletion(Request $request, string $id): JsonResponse
    {
        $proposal = Proposal::find($id);

        if (!$proposal) {
            return response()->json(['message' => 'Proposal not found'], 404);
        }

        $notes = $request->input('reviewNotes', 'Rejected by administrator');

        $delReq = $proposal->deletion_request;
        if ($delReq) {
            $delReq['status'] = 'rejected';
            $delReq['reviewedBy'] = [
                'id' => $request->user()->id,
                'name' => $request->user()->name,
            ];
            $delReq['reviewedAt'] = now()->toISOString();
            $delReq['reviewNotes'] = $notes;
        }

        $history = $proposal->activity_history ?? [];
        $history[] = [
            'id' => 'act_'.now()->timestamp,
            'timestamp' => now()->toISOString(),
            'actor' => ['name' => $request->user()->name],
            'action' => 'Deletion Request Rejected',
            'note' => $notes,
        ];

        $proposal->update([
            'deletion_request' => $delReq,
            'activity_history' => $history,
        ]);

        AuditLogService::log(
            $request->user(),
            'PROPOSAL_DELETE_REJECTED',
            'Proposal',
            $proposal->id,
            $proposal->title,
            "Deletion request for proposal {$proposal->id} rejected."
        );

        $proposal->load(['owner', 'reviewer', 'resources', 'deliverables.versions']);

        return response()->json(new ProposalResource($proposal));
    }
}
