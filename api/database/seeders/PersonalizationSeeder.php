<?php

namespace Database\Seeders;

use App\Models\Personalization;
use Illuminate\Database\Seeder;

class PersonalizationSeeder extends Seeder
{
    public function run(): void
    {
        Personalization::updateOrCreate(
            ['user_id' => 'usr_001'],
            [
                'theme' => 'dark',
                'theme_color' => 'tangelo',
                'font_style' => 'sans',
                'time_format' => '12h',
            ]
        );
    }
}
