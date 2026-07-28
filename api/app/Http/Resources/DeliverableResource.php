<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DeliverableResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $currentVer = $this->relationLoaded('versions') ? $this->versions->first() : null;

        return [
            'id' => $this->id,
            'proposalId' => $this->proposal_id,
            'proposalTitle' => $this->relationLoaded('proposal') ? $this->proposal?->title : null,
            'owner' => $this->relationLoaded('proposal') && $this->proposal?->owner ? new UserResource($this->proposal->owner) : null,
            'title' => $this->title,
            'type' => $this->type,
            'requirement' => $this->requirement,
            'description' => $this->description,
            'dueDate' => $this->due_date?->format('Y-m-d'),
            'status' => $this->status,
            'reviewerNotes' => $this->reviewer_notes,
            'currentVersion' => $currentVer ? new DeliverableVersionResource($currentVer) : null,
            'versions' => DeliverableVersionResource::collection($this->whenLoaded('versions')),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
