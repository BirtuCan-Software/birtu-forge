<?php

namespace App\Http\Controllers;

use App\Http\Resources\QuizResource;
use App\Http\Resources\QuizSubmissionResource;
use App\Models\CategoryScore;
use App\Models\CompetencyRecord;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\QuizSubmission;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class QuizController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Quiz::with('questions');

        if ($request->has('presentationId')) {
            $query->where('presentation_id', $request->presentationId);
        }

        if ($request->has('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        $quizzes = $query->orderBy('created_at', 'desc')->get();

        return response()->json(QuizResource::collection($quizzes));
    }

    public function show(string $id): JsonResponse
    {
        $quiz = Quiz::with('questions')->find($id);

        if (!$quiz) {
            return response()->json(['message' => 'Quiz not found'], 404);
        }

        return response()->json(new QuizResource($quiz));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'presentationId' => 'nullable|string',
            'category' => 'required|string',
            'instructions' => 'nullable|string',
            'maxAttempts' => 'nullable|integer|min:1',
            'globalDurationSeconds' => 'nullable|integer',
            'questions' => 'nullable|array',
        ]);

        $newId = 'QUIZ-'.now()->year.'-'.Str::upper(Str::random(8));

        $quiz = Quiz::create([
            'id' => $newId,
            'presentation_id' => $validated['presentationId'] ?? null,
            'title' => $validated['title'],
            'instructions' => $validated['instructions'] ?? 'Complete all questions to earn competency points.',
            'category' => $validated['category'],
            'status' => 'draft',
            'passing_score_percent' => 80,
            'high_score_threshold_percent' => 95,
            'opens_at' => now(),
            'closes_at' => now()->addDays(7),
            'time_limit_minutes' => 15,
            'max_attempts' => $validated['maxAttempts'] ?? 2,
            'competency_boost_enabled' => true,
            'global_duration_seconds' => $validated['globalDurationSeconds'] ?? null,
        ]);

        if (!empty($validated['questions'])) {
            foreach ($validated['questions'] as $idx => $q) {
                QuizQuestion::create([
                    'id' => $q['id'] ?? ('q_'.Str::ulid().'_'.$idx),
                    'quiz_id' => $quiz->id,
                    'prompt' => $q['prompt'] ?? $q['questionText'] ?? '',
                    'type' => $q['type'] ?? 'multiple_choice',
                    'options' => $q['options'] ?? [],
                    'correct_answer' => (string) ($q['correctAnswer'] ?? $q['correctOptionIndex'] ?? '0'),
                    'explanation' => $q['explanation'] ?? '',
                    'points' => $q['points'] ?? 10,
                    'sub_skill' => $q['subSkill'] ?? "{$validated['category']} Technical Mastery",
                    'difficulty' => $q['difficulty'] ?? 'medium',
                    'duration_seconds' => $q['durationSeconds'] ?? 15,
                ]);
            }
        }

        $quiz->load('questions');

        return response()->json(new QuizResource($quiz), 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $quiz = Quiz::find($id);

        if (!$quiz) {
            return response()->json(['message' => 'Quiz not found'], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'instructions' => 'sometimes|nullable|string',
            'maxAttempts' => 'sometimes|integer|min:1',
            'globalDurationSeconds' => 'sometimes|nullable|integer',
            'questions' => 'sometimes|array',
            'category' => 'sometimes|string',
        ]);

        $updateData = [];
        if (isset($validated['title'])) $updateData['title'] = $validated['title'];
        if (array_key_exists('instructions', $validated)) $updateData['instructions'] = $validated['instructions'];
        if (isset($validated['maxAttempts'])) $updateData['max_attempts'] = $validated['maxAttempts'];
        if (array_key_exists('globalDurationSeconds', $validated)) $updateData['global_duration_seconds'] = $validated['globalDurationSeconds'];
        if (isset($validated['category'])) $updateData['category'] = $validated['category'];

        DB::transaction(function () use ($quiz, $updateData, $validated) {
            $quiz->update($updateData);

            if (isset($validated['questions'])) {
                QuizQuestion::where('quiz_id', $quiz->id)->delete();
                foreach ($validated['questions'] as $idx => $q) {
                    QuizQuestion::create([
                        'id' => $q['id'] ?? ('q_'.Str::ulid().'_'.$idx),
                        'quiz_id' => $quiz->id,
                        'prompt' => $q['prompt'] ?? $q['questionText'] ?? '',
                        'type' => $q['type'] ?? 'multiple_choice',
                        'options' => $q['options'] ?? [],
                        'correct_answer' => (string) ($q['correctAnswer'] ?? $q['correctOptionIndex'] ?? '0'),
                        'explanation' => $q['explanation'] ?? '',
                        'points' => $q['points'] ?? 10,
                        'sub_skill' => $q['subSkill'] ?? "{$quiz->category} Technical Mastery",
                        'difficulty' => $q['difficulty'] ?? 'medium',
                        'duration_seconds' => $q['durationSeconds'] ?? 15,
                    ]);
                }
            }
        });

        $quiz->load('questions');

        return response()->json(new QuizResource($quiz));
    }

    public function publish(string $id): JsonResponse
    {
        $quiz = Quiz::find($id);

        if (!$quiz) {
            return response()->json(['message' => 'Quiz not found'], 404);
        }

        $quiz->update(['status' => 'published']);

        $quiz->load('questions');

        return response()->json(new QuizResource($quiz));
    }

    public function destroy(string $id): JsonResponse
    {
        $quiz = Quiz::find($id);

        if (!$quiz) {
            return response()->json(['message' => 'Quiz not found'], 404);
        }

        $quiz->delete();

        return response()->json(['message' => 'Quiz deleted successfully']);
    }

    public function submit(Request $request, string $id): JsonResponse
    {
        $quiz = Quiz::with('questions')->find($id);

        if (!$quiz) {
            return response()->json(['message' => 'Quiz not found'], 404);
        }

        $answers = $request->input('answers', []);
        $user = $request->user();

        $totalPoints = 0;
        $earnedPoints = 0;

        foreach ($quiz->questions as $q) {
            $pts = $q->points ?: 10;
            $totalPoints += $pts;
            $userAns = strtolower(trim($answers[$q->id] ?? ''));
            $correctAns = strtolower(trim($q->correct_answer ?? ''));

            if ($userAns === $correctAns) {
                $earnedPoints += $pts;
            }
        }

        $scorePercent = $totalPoints > 0 ? (int) round(($earnedPoints / $totalPoints) * 100) : 100;
        $passed = $scorePercent >= $quiz->passing_score_percent;
        $boost = $passed ? (float) round(($scorePercent / 100) * 15, 1) : 0.0;

        $submission = QuizSubmission::create([
            'id' => 'sub_'.Str::ulid(),
            'quiz_id' => $quiz->id,
            'user_id' => $user->id,
            'user_name' => $user->name,
            'score_percent' => $scorePercent,
            'passed' => $passed,
            'answers' => $answers,
            'competency_boost_earned' => $boost,
            'submitted_at' => now(),
        ]);

        // Auto-boost competency score if passed
        if ($passed && $boost > 0) {
            $record = CompetencyRecord::firstOrCreate(
                ['user_id' => $user->id],
                ['overall_score' => 0]
            );

            $catScore = CategoryScore::firstOrCreate(
                [
                    'competency_record_id' => $record->id,
                    'category' => $quiz->category,
                ],
                [
                    'score' => 0,
                    'level' => 'Emerging',
                    'trend' => 0,
                    'research_contribution' => 0,
                    'quiz_contribution' => 0,
                    'evidence_count' => 0,
                ]
            );

            $newScore = min(100.0, $catScore->score + ($boost * 0.2));
            $catScore->update([
                'score' => $newScore,
                'level' => match (true) {
                    $newScore >= 85 => 'Expert',
                    $newScore >= 75 => 'Advanced',
                    $newScore >= 60 => 'Proficient',
                    $newScore >= 40 => 'Developing',
                    default => 'Emerging',
                },
                'trend' => $catScore->trend + $boost,
                'quiz_contribution' => $catScore->quiz_contribution + $boost,
                'evidence_count' => $catScore->evidence_count + 1,
            ]);

            $record->update([
                'overall_score' => round($record->categoryScores()->sum('score') / 16, 1),
            ]);
        }

        AuditLogService::log(
            $user,
            'QUIZ_COMPLETED',
            'Quiz',
            $quiz->id,
            $quiz->title,
            "Completed quiz {$quiz->id}. Score: {$scorePercent}%. Passed: ".($passed ? 'Yes' : 'No')
        );

        return response()->json(new QuizSubmissionResource($submission));
    }
}
