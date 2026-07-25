<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuizSubmissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'quizId' => $this->quiz_id,
            'userId' => $this->user_id,
            'userName' => $this->user_name,
            'scorePercent' => $this->score_percent,
            'passed' => (bool) $this->passed,
            'answers' => $this->answers ?? [],
            'competencyBoostEarned' => $this->competency_boost_earned,
            'submittedAt' => $this->submitted_at?->toISOString(),
            'completedAt' => $this->submitted_at?->toISOString(),
        ];
    }
}
