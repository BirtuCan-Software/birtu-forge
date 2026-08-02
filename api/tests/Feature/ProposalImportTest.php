<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProposalImportTest extends TestCase
{
    use RefreshDatabase;

    public function test_json_shape_creates_complete_nested_proposal(): void
    {
        $user = User::create([
            'id' => 'usr_import', 'name' => 'Importer', 'email' => 'import@example.com',
            'password' => Hash::make('password'), 'role' => 'researcher', 'roles' => ['researcher'],
        ]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/proposals', [
            'title' => 'Round trip', 'category' => 'Engineering', 'difficulty' => 'advanced',
            'tags' => ['JSON'], 'problemStatement' => 'Preserve everything',
            'expectedOutcomes' => ['Reusable export'], 'scope' => 'All author content',
            'outOfScope' => 'Workflow history', 'timeEstimate' => '8 hours',
            'targetCompletionDate' => '2026-09-30', 'presentationDurationMinutes' => 45,
            'resources' => [[
                'title' => 'Specification', 'url' => 'https://example.com/spec',
                'type' => 'document', 'notes' => 'Primary source',
            ]],
            'deliverables' => [[
                'title' => 'Report', 'type' => 'written_document', 'requirement' => 'mandatory',
                'description' => 'Final findings', 'dueDate' => '2026-09-29', 'status' => 'not_started',
            ]],
        ]);

        $response->assertCreated()
            ->assertJsonPath('resources.0.title', 'Specification')
            ->assertJsonPath('deliverables.0.description', 'Final findings')
            ->assertJsonPath('deliverables.0.dueDate', '2026-09-29');
        $this->assertDatabaseHas('proposal_resources', ['title' => 'Specification', 'notes' => 'Primary source']);
        $this->assertDatabaseHas('deliverables', ['title' => 'Report', 'description' => 'Final findings']);
    }
}
