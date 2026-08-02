<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;

class UploadService
{
    public function store(UploadedFile $file, string $directory): string
    {
        $path = Storage::disk('uploads')->putFile($directory, $file);

        return Storage::disk('uploads')->url($path);
    }

    public function storeDataUrl(string $dataUrl, string $directory): string
    {
        if (!preg_match('/^data:([\w.+-]+\/[\w.+-]+);base64,(.+)$/s', $dataUrl, $matches)) {
            throw new InvalidArgumentException('Invalid Base64 data URL.');
        }

        $contents = base64_decode(str_replace(' ', '+', $matches[2]), true);
        if ($contents === false) {
            throw new InvalidArgumentException('Invalid Base64 payload.');
        }

        $extension = match ($matches[1]) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/gif' => 'gif',
            'image/webp' => 'webp',
            'application/pdf' => 'pdf',
            'application/zip', 'application/x-zip-compressed' => 'zip',
            'text/plain' => 'txt',
            default => 'bin',
        };
        $path = $directory.'/'.Str::uuid().'.'.$extension;
        Storage::disk('uploads')->put($path, $contents);

        if (Storage::disk('uploads')->size($path) !== strlen($contents)
            || hash('sha256', Storage::disk('uploads')->get($path)) !== hash('sha256', $contents)) {
            Storage::disk('uploads')->delete($path);
            throw new InvalidArgumentException('Stored upload failed verification.');
        }

        return Storage::disk('uploads')->url($path);
    }
}
