<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuditLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'actor' => $this->relationLoaded('actor') && $this->actor ? new UserResource($this->actor) : null,
            'action' => $this->action,
            'entityType' => $this->entity_type,
            'entityId' => $this->entity_id,
            'entityName' => $this->entity_name,
            'summary' => $this->summary,
            'details' => $this->details,
            'timestamp' => $this->timestamp?->toISOString(),
            'createdAt' => $this->created_at?->toISOString(),
        ];
    }
}
