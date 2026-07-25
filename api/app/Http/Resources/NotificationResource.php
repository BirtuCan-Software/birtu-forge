<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'title' => $this->title,
            'message' => $this->message,
            'type' => $this->type,
            'read' => (bool) $this->read,
            'link' => $this->link,
            'timestamp' => $this->timestamp?->toISOString(),
            'createdAt' => $this->created_at?->toISOString(),
        ];
    }
}
