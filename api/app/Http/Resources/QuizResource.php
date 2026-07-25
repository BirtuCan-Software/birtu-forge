<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuizResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'presentationId' => $this->presentation_id,
            'title' => $this->title,
            'instructions' => $this->instructions,
            'category' => $this->category,
            'status' => $this->status,
            'published' => $this->status === 'published' || $this->status === 'open',
            'passingScorePercent' => $this->passing_score_percent,
            'highScoreThresholdPercent' => $this->high_score_threshold_percent,
            'opensAt' => $this->opens_at?->toISOString(),
            'closesAt' => $this->closes_at?->toISOString(),
            'timeLimitMinutes' => $this->time_limit_minutes,
            'maxAttempts' => $this->max_attempts,
            'competencyBoostEnabled' => (bool) $this->competency_boost_enabled,
            'globalDurationSeconds' => $this->global_duration_seconds,
            'questions' => QuizQuestionResource::collection($this->whenLoaded('questions')),
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
