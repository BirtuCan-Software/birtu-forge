<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuizQuestionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'prompt' => $this->prompt,
            'type' => $this->type,
            'options' => $this->options ?? [],
            'correctAnswer' => (string) $this->correct_answer,
            'explanation' => $this->explanation,
            'points' => $this->points,
            'subSkill' => $this->sub_skill,
            'difficulty' => $this->difficulty,
            'durationSeconds' => $this->duration_seconds,
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
