<?php

namespace App\Http\Controllers;

use App\Http\Resources\PresentationResource;
use App\Models\AgendaItem;
use App\Models\Presentation;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PresentationController extends Controller
{
    private function canManage(Request $request, Presentation $presentation): bool
    {
        return $request->user()->role === 'admin' || $presentation->presenter_id === $request->user()->id;
    }

    public function index(Request $request): JsonResponse
    {
        $query = Presentation::with(['presenter', 'agenda']);

        $activeTab = $request->input('activeTab', 'upcoming');

        if ($activeTab === 'live') {
            $query->where('status', 'live');
        } elseif ($activeTab === 'completed') {
            $query->where('status', 'completed');
        } elseif ($activeTab === 'mine') {
            $query->where('presenter_id', $request->user()->id);
        } else {
            $query->whereIn('status', ['scheduled', 'live', 'draft']);
        }

        if ($request->has('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        $limit = min(100, max(1, $request->integer('limit', 10)));
        $presentations = $query->orderBy('starts_at', 'asc')->paginate($limit);

        return response()->json([
            'data' => PresentationResource::collection($presentations->items()),
            'total' => $presentations->total(),
            'page' => $presentations->currentPage(),
            'limit' => $presentations->perPage(),
            'totalPages' => $presentations->lastPage(),
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $presentation = Presentation::with(['presenter', 'agenda'])->find($id);

        if (!$presentation) {
            return response()->json(['message' => 'Presentation not found'], 404);
        }

        return response()->json(new PresentationResource($presentation));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'proposalId' => 'required|exists:proposals,id',
            'title' => 'required|string|max:255',
            'category' => 'nullable|string',
            'startsAt' => 'required|date',
            'durationMinutes' => 'nullable|integer',
            'locationType' => 'nullable|in:physical,video,hybrid',
            'location' => 'nullable|string',
            'meetingUrl' => 'nullable|string|max:2048',
            'capacity' => 'nullable|integer',
        ]);

        $nextId = 'PRES-'.now()->year.'-'.Str::upper(Str::random(8));

        $presentation = Presentation::create([
            'id' => $nextId,
            'proposal_id' => $validated['proposalId'],
            'title' => $validated['title'],
            'presenter_id' => $request->user()->id,
            'category' => $validated['category'] ?? 'Engineering',
            'status' => 'scheduled',
            'starts_at' => $validated['startsAt'],
            'duration_minutes' => $validated['durationMinutes'] ?? 45,
            'timezone' => 'Europe/London',
            'location_type' => $validated['locationType'] ?? 'hybrid',
            'location' => $validated['location'] ?? 'Google Meet',
            'meeting_url' => $validated['meetingUrl'] ?? 'https://meet.google.com/birtu-pres',
            'capacity' => $validated['capacity'] ?? 100,
            'attendee_count' => 1,
        ]);

        // Default agendas
        $agendas = [
            ['id' => 'ag_'.Str::random(5), 'presentation_id' => $nextId, 'title' => 'Problem Context & Methodology', 'duration_minutes' => 15, 'description' => 'Overview', 'completed' => false],
            ['id' => 'ag_'.Str::random(5), 'presentation_id' => $nextId, 'title' => 'Technical Architecture & Benchmarks', 'duration_minutes' => 20, 'description' => 'Technical Deep Dive', 'completed' => false],
            ['id' => 'ag_'.Str::random(5), 'presentation_id' => $nextId, 'title' => 'Interactive Q&A', 'duration_minutes' => 10, 'description' => 'Open Floor', 'completed' => false],
        ];

        foreach ($agendas as $ag) {
            AgendaItem::create($ag);
        }

        AuditLogService::log(
            $request->user(),
            'PRESENTATION_SCHEDULED',
            'Presentation',
            $presentation->id,
            $presentation->title,
            "Scheduled presentation {$presentation->id}"
        );

        $presentation->load(['presenter', 'agenda']);

        return response()->json(new PresentationResource($presentation), 201);
    }

    public function updateAgenda(Request $request, string $id): JsonResponse
    {
        $presentation = Presentation::find($id);

        if (!$presentation) {
            return response()->json(['message' => 'Presentation not found'], 404);
        }
        if (!$this->canManage($request, $presentation)) {
            return response()->json(['message' => 'You cannot modify this presentation.'], 403);
        }

        $validated = $request->validate([
            'agenda' => 'required|array',
            'agenda.*.title' => 'required|string',
            'agenda.*.durationMinutes' => 'required|integer',
            'agenda.*.description' => 'nullable|string',
            'agenda.*.completed' => 'nullable|boolean',
        ]);

        DB::transaction(function () use ($id, $validated) {
            AgendaItem::where('presentation_id', $id)->delete();

            foreach ($validated['agenda'] as $ag) {
                AgendaItem::create([
                    'id' => $ag['id'] ?? ('ag_'.Str::random(5)),
                    'presentation_id' => $id,
                    'title' => $ag['title'],
                    'duration_minutes' => $ag['durationMinutes'],
                    'description' => $ag['description'] ?? '',
                    'completed' => $ag['completed'] ?? false,
                ]);
            }
        });

        $presentation->load(['presenter', 'agenda']);

        return response()->json(new PresentationResource($presentation));
    }

    public function setLive(Request $request, string $id): JsonResponse
    {
        $presentation = Presentation::find($id);

        if (!$presentation) {
            return response()->json(['message' => 'Presentation not found'], 404);
        }
        if (!$this->canManage($request, $presentation)) {
            return response()->json(['message' => 'You cannot start this presentation.'], 403);
        }

        $presentation->update(['status' => 'live']);

        AuditLogService::log(
            $request->user(),
            'PRESENTATION_LIVE',
            'Presentation',
            $presentation->id,
            $presentation->title,
            "Presentation {$presentation->id} is now LIVE"
        );

        $presentation->load(['presenter', 'agenda']);

        return response()->json(new PresentationResource($presentation));
    }

    public function endPresentation(Request $request, string $id): JsonResponse
    {
        $presentation = Presentation::find($id);

        if (!$presentation) {
            return response()->json(['message' => 'Presentation not found'], 404);
        }
        if (!$this->canManage($request, $presentation)) {
            return response()->json(['message' => 'You cannot end this presentation.'], 403);
        }

        $recordingUrl = $request->input('recordingUrl', $presentation->recording_url ?: 'https://birtucan-internal.s3.amazonaws.com/recordings/demo.mp4');

        $presentation->update([
            'status' => 'completed',
            'recording_url' => $recordingUrl,
        ]);

        AuditLogService::log(
            $request->user(),
            'PRESENTATION_COMPLETED',
            'Presentation',
            $presentation->id,
            $presentation->title,
            "Completed presentation {$presentation->id}"
        );

        $presentation->load(['presenter', 'agenda']);

        return response()->json(new PresentationResource($presentation));
    }
}
