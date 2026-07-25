<?php

namespace App\Http\Controllers;

use App\Http\Resources\NotificationResource;
use App\Models\NotificationItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $notifications = NotificationItem::where('user_id', $user->id)
            ->orderBy('timestamp', 'desc')
            ->get();

        return response()->json(NotificationResource::collection($notifications));
    }

    public function markRead(Request $request, string $id): JsonResponse
    {
        $notif = NotificationItem::where('user_id', $request->user()->id)->where('id', $id)->first();

        if ($notif) {
            $notif->update(['read' => true]);
        }

        return response()->json(['message' => 'Notification marked as read']);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        NotificationItem::where('user_id', $request->user()->id)->update(['read' => true]);

        return response()->json(['message' => 'All notifications marked as read']);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        NotificationItem::where('user_id', $request->user()->id)->where('id', $id)->delete();

        return response()->json(['message' => 'Notification deleted']);
    }

    public function destroyAll(Request $request): JsonResponse
    {
        NotificationItem::where('user_id', $request->user()->id)->delete();

        return response()->json(['message' => 'All notifications deleted']);
    }
}
