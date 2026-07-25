<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryScoreResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'category' => $this->category,
            'score' => (float) $this->score,
            'level' => $this->level,
            'trend' => (float) $this->trend,
            'researchContribution' => (float) $this->research_contribution,
            'quizContribution' => (float) $this->quiz_contribution,
            'evidenceCount' => (int) $this->evidence_count,
        ];
    }
}
