<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompetencyRecordResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'userId' => $this->user_id,
            'overallScore' => (float) $this->overall_score,
            'updatedAt' => $this->updated_at?->toISOString(),
            'categories' => CategoryScoreResource::collection($this->whenLoaded('categoryScores')),
        ];
    }
}
