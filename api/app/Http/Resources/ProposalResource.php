<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProposalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'owner' => new UserResource($this->whenLoaded('owner')),
            'reviewer' => new UserResource($this->whenLoaded('reviewer')),
            'category' => $this->category,
            'difficulty' => $this->difficulty,
            'tags' => $this->tags ?? [],
            'status' => $this->status,
            'problemStatement' => $this->problem_statement,
            'expectedOutcomes' => $this->expected_outcomes ?? [],
            'scope' => $this->scope,
            'outOfScope' => $this->out_of_scope,
            'timeEstimate' => $this->time_estimate,
            'targetCompletionDate' => $this->target_completion_date?->format('Y-m-d'),
            'presentationDurationMinutes' => $this->presentation_duration_minutes,
            'progressPercent' => $this->progress_percent,
            'reviewFeedback' => $this->review_feedback,
            'reviewHistory' => $this->review_history ?? [],
            'activityHistory' => $this->activity_history ?? [],
            'auditHistory' => $this->activity_history ?? [],
            'extension' => $this->extension_state ?? [
                'used' => 0,
                'maxAllowed' => 1,
                'status' => 'none',
                'originalDeadline' => $this->target_completion_date?->format('Y-m-d'),
                'currentDeadline' => $this->target_completion_date?->format('Y-m-d'),
            ],
            'deletionRequest' => $this->deletion_request,
            'resources' => ResourceItemResource::collection($this->whenLoaded('resources')),
            'deliverables' => DeliverableResource::collection($this->whenLoaded('deliverables')),
            'submittedAt' => $this->submitted_at?->toISOString(),
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
