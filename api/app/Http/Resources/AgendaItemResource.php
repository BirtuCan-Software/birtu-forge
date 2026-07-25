<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AgendaItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'durationMinutes' => $this->duration_minutes,
            'description' => $this->description,
            'completed' => (bool) $this->completed,
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
