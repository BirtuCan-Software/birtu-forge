<?php

namespace Database\Seeders;

use App\Models\PeerFeedback;
use Illuminate\Database\Seeder;

class PeerFeedbackSeeder extends Seeder
{
    public function run(): void
    {
        PeerFeedback::updateOrCreate(
            ['id' => 'fb_001'],
            [
                'presentation_id' => 'PRES-2026-0035',
                'proposal_id' => 'PROP-2026-0008',
                'user_id' => 'usr_001',
                'user_name' => 'Alex Rivera',
                'mastery_rating' => 'expert',
                'clear_aspects' => 'The explanation of Node.js event loop blocks versus Rust thread pool offloading was crystal clear.',
                'improvement_aspects' => 'More benchmarks comparing neon versus napi-rs would be great.',
                'next_topics' => 'SIMD vectorization in WebAssembly.',
                'key_takeaways' => ['N-API Memory Safety', 'ChaCha20 Performance'],
                'is_anonymous' => false,
            ]
        );
    }
}
