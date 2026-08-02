<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\UploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::query();

        if ($request->has('roleFilter') && $request->roleFilter !== 'all') {
            $query->where('role', $request->roleFilter);
        }

        if ($request->filled('searchTerm')) {
            $q = strtolower(trim($request->searchTerm));
            $query->where(function ($sub) use ($q) {
                $sub->whereRaw('LOWER(name) LIKE ?', ["%{$q}%"])
                    ->orWhereRaw('LOWER(email) LIKE ?', ["%{$q}%"])
                    ->orWhereRaw('LOWER(title) LIKE ?', ["%{$q}%"]);
            });
        }

        $limit = min(100, max(1, $request->integer('limit', 5)));
        $users = $query->orderBy('created_at', 'desc')->paginate($limit);

        return response()->json([
            'data' => UserResource::collection($users->items()),
            'total' => $users->total(),
            'page' => $users->currentPage(),
            'limit' => $users->perPage(),
            'totalPages' => $users->lastPage(),
        ]);
    }

    public function store(Request $request, UploadService $uploads): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'role' => 'required|in:researcher,admin',
            'roles' => 'nullable|array',
            'title' => 'nullable|string|max:255',
            'avatar' => 'nullable|url|max:2048',
            'avatar_file' => 'nullable|file|image|mimes:jpg,jpeg,png,gif,webp|max:2048',
            'password' => 'nullable|string|min:6',
        ]);

        $newId = 'usr_'.Str::random(8);

        $user = User::create([
            'id' => $newId,
            'name' => $validated['name'],
            'email' => strtolower(trim($validated['email'])),
            'password' => Hash::make($validated['password'] ?? 'password'),
            'avatar' => $request->hasFile('avatar_file')
                ? $uploads->store($request->file('avatar_file'), 'avatars')
                : ($validated['avatar'] ?? "https://api.dicebear.com/7.x/avataaars/svg?seed={$validated['email']}"),
            'role' => $validated['role'],
            'roles' => $validated['roles'] ?? [$validated['role']],
            'title' => $validated['title'] ?? 'Junior Researcher',
        ]);

        AuditLogService::log(
            $request->user(),
            'USER_CREATED',
            'User',
            $user->id,
            $user->name,
            "Created user account {$user->name} ({$user->email})"
        );

        return response()->json(new UserResource($user), 201);
    }

    public function update(Request $request, string $id, UploadService $uploads): JsonResponse
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => "sometimes|email|unique:users,email,{$id}",
            'role' => 'sometimes|in:researcher,admin',
            'roles' => 'sometimes|array',
            'title' => 'sometimes|nullable|string|max:255',
            'avatar' => 'sometimes|nullable|url|max:2048',
            'avatar_file' => 'sometimes|file|image|mimes:jpg,jpeg,png,gif,webp|max:2048',
        ]);

        if ($request->hasFile('avatar_file')) {
            $validated['avatar'] = $uploads->store($request->file('avatar_file'), 'avatars');
        }
        unset($validated['avatar_file']);

        $user->update($validated);

        AuditLogService::log(
            $request->user(),
            'USER_UPDATED',
            'User',
            ($user->id ?? $id),
            ($user->name ?? 'User'),
            "Updated user account credentials for ID {$id}"
        );

        return response()->json(new UserResource($user));
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        if ($request->user()->id === $id) {
            return response()->json(['message' => 'You cannot delete your own active administrator account.'], 422);
        }

        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $userName = $user->name;
        $userEmail = $user->email;

        $user->delete();

        AuditLogService::log(
            $request->user(),
            'USER_DELETED',
            'User',
            $id,
            $userName,
            "Deleted user account {$userName} ({$userEmail})"
        );

        return response()->json(['message' => 'User deleted successfully']);
    }
}
