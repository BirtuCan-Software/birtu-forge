<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DeliverableVersionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'version' => $this->version,
            'fileUrl' => $this->file_url,
            'notes' => $this->notes,
            'submittedAt' => $this->submitted_at?->toISOString(),
        ];
    }
}
