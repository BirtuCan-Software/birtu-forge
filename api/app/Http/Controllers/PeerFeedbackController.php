<?php

namespace App\Http\Controllers;

use App\Http\Resources\PeerFeedbackResource;
use App\Models\PeerFeedback;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PeerFeedbackController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = PeerFeedback::with('user');

        if ($request->has('presentationId')) {
            $query->where('presentation_id', $request->presentationId);
        }

        if ($request->has('proposalId')) {
            $query->where('proposal_id', $request->proposalId);
        }

        if ($request->has('userId')) {
            $query->where('user_id', $request->userId);
        }

        $feedbacks = $query->orderBy('created_at', 'desc')->get();

        return response()->json(PeerFeedbackResource::collection($feedbacks));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'presentationId' => 'nullable|string',
            'proposalId' => 'nullable|string',
            'masteryRating' => 'required_without:overallRating|in:expert,proficient,developing,needs_work',
            'overallRating' => 'required_without:masteryRating|in:expert,proficient,developing,needs_work',
            'clearAspects' => 'nullable|string',
            'clarityFeedback' => 'nullable|string',
            'improvementAspects' => 'nullable|string',
            'growthAreas' => 'nullable|string',
            'nextTopics' => 'nullable|string',
            'keyTakeaways' => 'nullable|array',
            'isAnonymous' => 'nullable|boolean',
        ]);

        $user = $request->user();

        $feedback = PeerFeedback::create([
            'id' => 'fb_'.Str::ulid(),
            'presentation_id' => $validated['presentationId'] ?? null,
            'proposal_id' => $validated['proposalId'] ?? null,
            'user_id' => $user->id,
            'user_name' => $validated['isAnonymous'] ?? false ? 'Anonymous Engineer' : $user->name,
            'mastery_rating' => $validated['masteryRating'] ?? $validated['overallRating'] ?? 'proficient',
            'clear_aspects' => $validated['clearAspects'] ?? $validated['clarityFeedback'] ?? '',
            'improvement_aspects' => $validated['improvementAspects'] ?? $validated['growthAreas'] ?? '',
            'next_topics' => $validated['nextTopics'] ?? '',
            'key_takeaways' => $validated['keyTakeaways'] ?? [],
            'is_anonymous' => $validated['isAnonymous'] ?? false,
        ]);

        AuditLogService::log(
            $user,
            'PEER_FEEDBACK_SUBMITTED',
            'PeerFeedback',
            $feedback->id,
            "Feedback for {$feedback->presentation_id}",
            "Submitted peer feedback with rating {$feedback->mastery_rating}"
        );

        $feedback->load('user');

        return response()->json(new PeerFeedbackResource($feedback), 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $feedback = PeerFeedback::find($id);

        if (!$feedback) {
            return response()->json(['message' => 'Peer feedback not found'], 404);
        }
        if ($request->user()->role !== 'admin' && $feedback->user_id !== $request->user()->id) {
            return response()->json(['message' => 'You cannot modify this feedback.'], 403);
        }

        $validated = $request->validate([
            'masteryRating' => 'sometimes|in:expert,proficient,developing,needs_work',
            'overallRating' => 'sometimes|in:expert,proficient,developing,needs_work,emerging,advanced',
            'clearAspects' => 'sometimes|nullable|string',
            'clarityFeedback' => 'sometimes|nullable|string',
            'improvementAspects' => 'sometimes|nullable|string',
            'growthAreas' => 'sometimes|nullable|string',
            'nextTopics' => 'sometimes|nullable|string',
            'keyTakeaways' => 'sometimes|array',
        ]);

        $updateData = [];
        if (isset($validated['masteryRating'])) $updateData['mastery_rating'] = $validated['masteryRating'];
        if (isset($validated['overallRating'])) $updateData['mastery_rating'] = $validated['overallRating'];
        if (isset($validated['clearAspects'])) $updateData['clear_aspects'] = $validated['clearAspects'];
        if (isset($validated['clarityFeedback'])) $updateData['clear_aspects'] = $validated['clarityFeedback'];
        if (isset($validated['improvementAspects'])) $updateData['improvement_aspects'] = $validated['improvementAspects'];
        if (isset($validated['growthAreas'])) $updateData['improvement_aspects'] = $validated['growthAreas'];
        if (isset($validated['nextTopics'])) $updateData['next_topics'] = $validated['nextTopics'];
        if (isset($validated['keyTakeaways'])) $updateData['key_takeaways'] = $validated['keyTakeaways'];

        $feedback->update($updateData);

        $feedback->load('user');

        return response()->json(new PeerFeedbackResource($feedback));
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $feedback = PeerFeedback::find($id);

        if (!$feedback) {
            return response()->json(['message' => 'Peer feedback not found'], 404);
        }
        if ($request->user()->role !== 'admin' && $feedback->user_id !== $request->user()->id) {
            return response()->json(['message' => 'You cannot delete this feedback.'], 403);
        }

        $feedback->delete();

        return response()->json(['message' => 'Peer feedback deleted successfully']);
    }
}
