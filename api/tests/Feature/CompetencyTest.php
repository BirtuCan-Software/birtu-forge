<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CompetencyTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_user_competency_starts_at_zero(): void
    {
        $user = User::create([
            'id' => 'usr_test',
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => Hash::make('password'),
            'role' => 'researcher',
            'roles' => ['researcher'],
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/competency/me');

        $response
            ->assertOk()
            ->assertJsonPath('overallScore', 0)
            ->assertJsonCount(16, 'categories')
            ->assertJsonPath('categories.0.score', 0)
            ->assertJsonPath('categories.0.level', 'Emerging')
            ->assertJsonPath('categories.0.trend', 0)
            ->assertJsonPath('categories.0.researchContribution', 0)
            ->assertJsonPath('categories.0.quizContribution', 0);
    }

    public function test_passed_quiz_increases_competency_from_zero(): void
    {
        $user = User::create([
            'id' => 'usr_test',
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => Hash::make('password'),
            'role' => 'researcher',
            'roles' => ['researcher'],
        ]);
        $quiz = Quiz::create([
            'id' => 'quiz_test',
            'title' => 'Programming Quiz',
            'category' => 'Programming',
            'status' => 'published',
            'passing_score_percent' => 80,
        ]);
        QuizQuestion::create([
            'id' => 'question_test',
            'quiz_id' => $quiz->id,
            'prompt' => 'Answer?',
            'correct_answer' => 'yes',
            'points' => 10,
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/quizzes/quiz_test/submit', [
            'answers' => ['question_test' => 'yes'],
        ]);

        $response->assertOk();
        $this->assertDatabaseHas('category_scores', [
            'category' => 'Programming',
            'score' => 3,
            'level' => 'Emerging',
            'quiz_contribution' => 15,
            'evidence_count' => 1,
        ]);
        $this->assertDatabaseHas('competency_records', [
            'user_id' => 'usr_test',
            'overall_score' => 0.2,
        ]);
    }

    public function test_org_metrics_and_taxonomy_use_database_counts(): void
    {
        $user = User::create([
            'id' => 'usr_admin',
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'roles' => ['admin'],
        ]);

        Sanctum::actingAs($user);

        $metrics = $this->getJson('/api/competency/org-metrics');
        $metrics
            ->assertOk()
            ->assertJsonPath('activeResearchTopicsCount', 0)
            ->assertJsonPath('upcomingShowcaseSlotsCount', 0)
            ->assertJsonPath('overdueResearchCount', 0)
            ->assertJsonPath('skillCoverageIndex', 0)
            ->assertJsonPath('heatmap.0.score', 0)
            ->assertJsonPath('heatmap.0.trend', 0);

        $taxonomy = $this->getJson('/api/competency/taxonomy');
        $taxonomy
            ->assertOk()
            ->assertJsonPath('0.activeProposalsCount', 0);
    }
}
