<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PresentationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'proposalId' => $this->proposal_id,
            'title' => $this->title,
            'presenter' => new UserResource($this->whenLoaded('presenter')),
            'category' => $this->category,
            'status' => $this->status,
            'startsAt' => $this->starts_at?->toISOString(),
            'scheduledAt' => $this->starts_at?->toISOString(),
            'durationMinutes' => $this->duration_minutes,
            'timezone' => $this->timezone,
            'locationType' => $this->location_type,
            'location' => $this->location,
            'meetingUrl' => $this->meeting_url,
            'capacity' => $this->capacity,
            'attendeeCount' => $this->attendee_count,
            'recordingUrl' => $this->recording_url ?? '',
            'quizId' => $this->quiz_id,
            'agenda' => AgendaItemResource::collection($this->whenLoaded('agenda')),
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
