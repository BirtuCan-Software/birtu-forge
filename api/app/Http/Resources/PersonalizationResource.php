<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PersonalizationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'theme' => $this->theme ?? 'dark',
            'themeColor' => $this->theme_color ?? 'tangelo',
            'fontStyle' => $this->font_style ?? 'sans',
            'timeFormat' => $this->time_format ?? '12h',
        ];
    }
}
