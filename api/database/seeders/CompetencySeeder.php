<?php

namespace Database\Seeders;

use App\Models\CategoryScore;
use App\Models\CompetencyRecord;
use Illuminate\Database\Seeder;

class CompetencySeeder extends Seeder
{
    public function run(): void
    {
        $record = CompetencyRecord::updateOrCreate(
            ['user_id' => 'usr_001'],
            ['overall_score' => 82.5]
        );

        $categories = [
            ['category' => 'Engineering', 'score' => 85.0, 'level' => 'Expert', 'trend' => 1.5, 'research_contribution' => 48.0, 'quiz_contribution' => 37.0, 'evidence_count' => 7],
            ['category' => 'Programming', 'score' => 88.0, 'level' => 'Expert', 'trend' => 2.1, 'research_contribution' => 50.0, 'quiz_contribution' => 38.0, 'evidence_count' => 8],
            ['category' => 'Frameworks', 'score' => 79.5, 'level' => 'Advanced', 'trend' => 3.0, 'research_contribution' => 42.0, 'quiz_contribution' => 37.5, 'evidence_count' => 5],
            ['category' => 'AI & Machine Learning', 'score' => 62.0, 'level' => 'Proficient', 'trend' => 8.5, 'research_contribution' => 35.0, 'quiz_contribution' => 27.0, 'evidence_count' => 4],
            ['category' => 'DevOps', 'score' => 74.0, 'level' => 'Proficient', 'trend' => 0.5, 'research_contribution' => 40.0, 'quiz_contribution' => 34.0, 'evidence_count' => 4],
            ['category' => 'Systems Architecture', 'score' => 78.4, 'level' => 'Advanced', 'trend' => 4.2, 'research_contribution' => 45.0, 'quiz_contribution' => 33.4, 'evidence_count' => 6],
            ['category' => 'Research Papers', 'score' => 91.0, 'level' => 'Expert', 'trend' => 5.0, 'research_contribution' => 55.0, 'quiz_contribution' => 36.0, 'evidence_count' => 9],
            ['category' => 'Testing & Security', 'score' => 81.2, 'level' => 'Advanced', 'trend' => 2.8, 'research_contribution' => 46.0, 'quiz_contribution' => 35.2, 'evidence_count' => 6],
            ['category' => 'Cloud Infrastructure', 'score' => 83.0, 'level' => 'Advanced', 'trend' => 3.5, 'research_contribution' => 47.0, 'quiz_contribution' => 36.0, 'evidence_count' => 5],
            ['category' => 'Data Engineering & Analytics', 'score' => 76.8, 'level' => 'Proficient', 'trend' => 4.1, 'research_contribution' => 41.0, 'quiz_contribution' => 35.8, 'evidence_count' => 4],
            ['category' => 'Cybersecurity & Governance', 'score' => 84.5, 'level' => 'Advanced', 'trend' => 2.0, 'research_contribution' => 48.0, 'quiz_contribution' => 36.5, 'evidence_count' => 6],
            ['category' => 'Mobile & Edge Computing', 'score' => 71.2, 'level' => 'Proficient', 'trend' => 1.8, 'research_contribution' => 38.0, 'quiz_contribution' => 33.2, 'evidence_count' => 3],
            ['category' => 'Quantum & Novel Computing', 'score' => 65.0, 'level' => 'Emerging', 'trend' => 6.2, 'research_contribution' => 35.0, 'quiz_contribution' => 30.0, 'evidence_count' => 2],
            ['category' => 'Frontend & UI/UX', 'score' => 89.2, 'level' => 'Expert', 'trend' => 3.1, 'research_contribution' => 51.0, 'quiz_contribution' => 38.2, 'evidence_count' => 7],
            ['category' => 'Database & Storage Systems', 'score' => 82.0, 'level' => 'Advanced', 'trend' => 2.5, 'research_contribution' => 45.0, 'quiz_contribution' => 37.0, 'evidence_count' => 5],
            ['category' => 'Distributed Systems & Networking', 'score' => 87.5, 'level' => 'Expert', 'trend' => 4.0, 'research_contribution' => 49.5, 'quiz_contribution' => 38.0, 'evidence_count' => 8],
        ];

        foreach ($categories as $cat) {
            CategoryScore::updateOrCreate(
                [
                    'competency_record_id' => $record->id,
                    'category' => $cat['category'],
                ],
                $cat
            );
        }
    }
}
