<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(['email' => 'admin@admin.com'], [
            'id' => 'admin-session',
            'name' => 'System Administrator',
            'password' => Hash::make('hamdi123'),
            'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin@admin.com',
            'role' => 'admin',
            'roles' => ['admin'],
            'title' => 'Administrator',
        ]);
    }
}
