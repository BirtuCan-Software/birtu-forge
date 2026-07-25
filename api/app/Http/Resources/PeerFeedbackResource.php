<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PeerFeedbackResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'presentationId' => $this->presentation_id,
            'proposalId' => $this->proposal_id,
            'userId' => $this->user_id,
            'userName' => $this->is_anonymous ? 'Anonymous Engineer' : $this->user_name,
            'evaluator' => $this->relationLoaded('user') ? new UserResource($this->user) : null,
            'masteryRating' => $this->mastery_rating,
            'overallRating' => $this->mastery_rating,
            'clearAspects' => $this->clear_aspects,
            'clarityFeedback' => $this->clear_aspects,
            'improvementAspects' => $this->improvement_aspects,
            'growthAreas' => $this->improvement_aspects,
            'nextTopics' => $this->next_topics,
            'keyTakeaways' => $this->key_takeaways ?? [],
            'isAnonymous' => (bool) $this->is_anonymous,
            'createdAt' => $this->created_at?->toISOString(),
            'submittedAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
