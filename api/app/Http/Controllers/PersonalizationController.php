<?php

namespace App\Http\Controllers;

use App\Http\Resources\PersonalizationResource;
use App\Models\Personalization;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PersonalizationController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $p = Personalization::firstOrCreate(
            ['user_id' => $request->user()->id],
            [
                'theme' => 'dark',
                'theme_color' => 'tangelo',
                'font_style' => 'sans',
                'time_format' => '12h',
            ]
        );

        return response()->json(new PersonalizationResource($p));
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'theme' => 'sometimes|in:dark,light',
            'themeColor' => 'sometimes|in:tangelo,emerald,blue,purple,crimson',
            'fontStyle' => 'sometimes|in:sans,serif,mono',
            'timeFormat' => 'sometimes|in:12h,24h',
        ]);

        $p = Personalization::firstOrCreate(
            ['user_id' => $request->user()->id],
            [
                'theme' => 'dark',
                'theme_color' => 'tangelo',
                'font_style' => 'sans',
                'time_format' => '12h',
            ]
        );

        $updateData = [];
        if (isset($validated['theme'])) $updateData['theme'] = $validated['theme'];
        if (isset($validated['themeColor'])) $updateData['theme_color'] = $validated['themeColor'];
        if (isset($validated['fontStyle'])) $updateData['font_style'] = $validated['fontStyle'];
        if (isset($validated['timeFormat'])) $updateData['time_format'] = $validated['timeFormat'];

        $p->update($updateData);

        return response()->json(new PersonalizationResource($p));
    }
}
