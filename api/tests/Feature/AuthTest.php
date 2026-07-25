<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_with_wrong_password_returns_unauthorized(): void
    {
        User::create([
            'id' => 'usr_test',
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => Hash::make('correct-password'),
            'role' => 'researcher',
            'roles' => ['researcher'],
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'test@example.com',
            'password' => 'wrong-password',
        ]);

        $response
            ->assertUnauthorized()
            ->assertJson([
                'message' => 'Invalid email or password credentials.',
            ]);
    }

    public function test_login_with_unknown_email_returns_unauthorized(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => 'missing@example.com',
            'password' => 'hamdi123',
        ]);

        $response
            ->assertUnauthorized()
            ->assertJson([
                'message' => 'Invalid email or password credentials.',
            ]);

        $this->assertDatabaseCount('users', 0);
    }
}
