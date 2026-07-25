<?php

namespace App\Http\Controllers;

use App\Models\Deliverable;
use App\Models\Presentation;
use App\Models\Proposal;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function globalSearch(Request $request): JsonResponse
    {
        $query = trim($request->input('query', ''));

        if (empty($query)) {
            return response()->json([]);
        }

        $q = strtolower($query);
        $results = [];

        // 1. Search Proposals
        $proposals = Proposal::with('owner')
            ->whereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
            ->orWhereRaw('LOWER(id) LIKE ?', ["%{$q}%"])
            ->orWhereRaw('LOWER(category) LIKE ?', ["%{$q}%"])
            ->limit(5)
            ->get();

        foreach ($proposals as $p) {
            $results[] = [
                'id' => $p->id,
                'type' => 'proposal',
                'title' => $p->title,
                'subtitle' => "Proposal • {$p->id} • Author: ".($p->owner?->name ?? 'Unknown'),
                'route' => "/proposals/{$p->id}",
                'category' => $p->category,
                'tags' => $p->tags ?? [],
                'ownerName' => $p->owner?->name,
            ];
        }

        // 2. Search Library Items (Deliverables)
        $deliverables = Deliverable::with(['proposal.owner'])
            ->whereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
            ->limit(5)
            ->get();

        foreach ($deliverables as $d) {
            $results[] = [
                'id' => $d->id,
                'type' => 'library',
                'title' => $d->title,
                'subtitle' => "Library • {$d->type} • Author: ".($d->proposal?->owner?->name ?? 'Unknown'),
                'route' => "/proposals/{$d->proposal_id}",
                'category' => $d->proposal?->category,
                'ownerName' => $d->proposal?->owner?->name,
            ];
        }

        // 3. Search Quizzes
        $quizzes = Quiz::whereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
            ->orWhereRaw('LOWER(category) LIKE ?', ["%{$q}%"])
            ->limit(5)
            ->get();

        foreach ($quizzes as $quiz) {
            $results[] = [
                'id' => $quiz->id,
                'type' => 'quiz',
                'title' => $quiz->title,
                'subtitle' => "Quiz • Passing Score: {$quiz->passing_score_percent}% • Category: {$quiz->category}",
                'route' => "/assessments/quizzes/{$quiz->id}/take",
                'category' => $quiz->category,
            ];
        }

        // 4. Search Users
        $users = User::whereRaw('LOWER(name) LIKE ?', ["%{$q}%"])
            ->orWhereRaw('LOWER(email) LIKE ?', ["%{$q}%"])
            ->orWhereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
            ->limit(5)
            ->get();

        foreach ($users as $u) {
            $results[] = [
                'id' => $u->id,
                'type' => 'user',
                'title' => $u->name,
                'subtitle' => "User Portfolio • ".($u->title ?? 'Researcher'),
                'route' => "/stats/{$u->id}",
                'ownerName' => $u->name,
            ];
        }

        // 5. Search Presentations
        $presentations = Presentation::with('presenter')
            ->whereRaw('LOWER(title) LIKE ?', ["%{$q}%"])
            ->orWhereRaw('LOWER(category) LIKE ?', ["%{$q}%"])
            ->limit(5)
            ->get();

        foreach ($presentations as $pres) {
            $results[] = [
                'id' => $pres->id,
                'type' => 'presentation',
                'title' => $pres->title,
                'subtitle' => "Presentation • Presenter: ".($pres->presenter?->name ?? 'Unknown')." • {$pres->location_type}",
                'route' => "/presentations/{$pres->id}",
                'category' => $pres->category,
                'ownerName' => $pres->presenter?->name,
            ];
        }

        return response()->json(array_slice($results, 0, 15));
    }
}
