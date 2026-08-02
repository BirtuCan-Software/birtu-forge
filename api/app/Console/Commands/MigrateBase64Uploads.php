<?php

namespace App\Console\Commands;

use App\Models\DeliverableVersion;
use App\Models\User;
use App\Services\UploadService;
use Illuminate\Console\Command;

class MigrateBase64Uploads extends Command
{
    protected $signature = 'uploads:migrate-base64 {--dry-run : Count rows without writing files}';
    protected $description = 'Move Base64 avatars and deliverable artifacts to the uploads disk';

    public function handle(UploadService $uploads): int
    {
        $migrated = 0;
        $failed = 0;

        foreach ([[User::class, 'avatar', 'avatars'], [DeliverableVersion::class, 'file_url', 'artifacts']] as [$model, $column, $directory]) {
            $model::query()->where($column, 'like', 'data:%;base64,%')
                ->chunkById(100, function ($rows) use ($uploads, $column, $directory, &$migrated, &$failed) {
                    foreach ($rows as $row) {
                        if ($this->option('dry-run')) {
                            $migrated++;
                            continue;
                        }
                        try {
                            $row->forceFill([$column => $uploads->storeDataUrl($row->{$column}, $directory)])->save();
                            $migrated++;
                        } catch (\Throwable $e) {
                            $failed++;
                            $this->error("{$row->getTable()} #{$row->getKey()}: {$e->getMessage()}");
                        }
                    }
                });
        }

        $this->info(($this->option('dry-run') ? 'Found' : 'Migrated')." {$migrated} upload(s); {$failed} failed.");

        return $failed === 0 ? self::SUCCESS : self::FAILURE;
    }
}
