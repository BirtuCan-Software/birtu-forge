<?php

namespace Tests\Feature;

use App\Models\Deliverable;
use App\Models\DeliverableVersion;
use App\Models\Proposal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_avatar_is_stored_as_a_file_url(): void
    {
        Storage::fake('uploads');
        $user = $this->user();
        Sanctum::actingAs($user);

        $response = $this->post('/api/auth/profile', [
            '_method' => 'PUT',
            'avatar_file' => UploadedFile::fake()->image('avatar.png', 64, 64),
        ], ['Accept' => 'application/json']);

        $response->assertOk();
        $this->assertStringNotContainsString('data:', $user->fresh()->avatar);
        $this->assertCount(1, Storage::disk('uploads')->allFiles('avatars'));

        $me = $this->getJson('/api/auth/me');
        $me->assertOk();
        $this->assertStringNotContainsString('data:', $me->getContent());
        $this->assertLessThan(50 * 1024, strlen($me->getContent()));
    }

    public function test_deliverable_artifact_is_stored_as_a_file_url(): void
    {
        Storage::fake('uploads');
        $user = $this->user();
        Sanctum::actingAs($user);
        Proposal::create([
            'id' => 'prop_test', 'title' => 'Test', 'owner_id' => $user->id,
            'category' => 'Testing', 'problem_statement' => 'Problem', 'scope' => 'Scope',
            'target_completion_date' => now()->addDay(),
        ]);
        Deliverable::create([
            'id' => 'DLV-test', 'proposal_id' => 'prop_test', 'title' => 'Artifact',
            'due_date' => now()->addDay(),
        ]);

        $response = $this->post('/api/deliverables/DLV-test/artifacts', [
            'file' => UploadedFile::fake()->create('report.pdf', 20, 'application/pdf'),
            'notes' => 'review me',
        ], ['Accept' => 'application/json']);

        $response->assertOk();
        $this->assertStringNotContainsString('data:', DeliverableVersion::first()->file_url);
        $this->assertCount(1, Storage::disk('uploads')->allFiles('artifacts'));
    }

    public function test_base64_migration_writes_and_verifies_files(): void
    {
        Storage::fake('uploads');
        $user = $this->user();
        $user->update(['avatar' => 'data:image/png;base64,'.base64_encode('png bytes')]);

        $this->artisan('uploads:migrate-base64')->assertSuccessful();

        $this->assertStringNotContainsString('data:', $user->fresh()->avatar);
        $this->assertSame('png bytes', Storage::disk('uploads')->get(Storage::disk('uploads')->allFiles('avatars')[0]));
    }

    private function user(): User
    {
        return User::create([
            'id' => 'usr_test', 'name' => 'Test User', 'email' => 'test@example.com',
            'password' => Hash::make('password'), 'role' => 'researcher', 'roles' => ['researcher'],
        ]);
    }
}
