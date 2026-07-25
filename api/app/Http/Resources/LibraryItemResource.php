<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LibraryItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'category' => $this->proposal?->category ?? 'Engineering',
            'difficulty' => $this->proposal?->difficulty ?? 'intermediate',
            'owner' => $this->proposal?->owner ? new UserResource($this->proposal->owner) : null,
            'dueDate' => $this->due_date?->format('Y-m-d'),
            'proposalTitle' => $this->proposal?->title,
            'proposalId' => $this->proposal_id,
            'tags' => $this->proposal?->tags ?? [],
        ];
    }
}
