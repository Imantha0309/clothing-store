<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class CloudinaryImageService
{
    /**
     * @return array{cloud_name:string,api_key:string,api_secret:string}|null
     */
    public function config(): ?array
    {
        $url = (string) config('services.cloudinary.url', '');
        if (trim($url) === '') {
            return null;
        }

        $parts = parse_url($url);
        if (! is_array($parts)) {
            throw new RuntimeException('Invalid CLOUDINARY_URL.');
        }

        $cloudName = $parts['host'] ?? null;
        $apiKey = $parts['user'] ?? null;
        $apiSecret = $parts['pass'] ?? null;

        if (! is_string($cloudName) || $cloudName === '' || ! is_string($apiKey) || $apiKey === '' || ! is_string($apiSecret) || $apiSecret === '') {
            throw new RuntimeException('Invalid CLOUDINARY_URL.');
        }

        return [
            'cloud_name' => $cloudName,
            'api_key' => $apiKey,
            'api_secret' => $apiSecret,
        ];
    }

    public function isEnabled(): bool
    {
        return $this->config() !== null;
    }

    /**
     * @return array{url:string,public_id:string}
     */
    public function upload(UploadedFile $file, string $folder = 'clothing-store/products'): array
    {
        $config = $this->config();
        if ($config === null) {
            throw new RuntimeException('Cloudinary is not configured.');
        }

        $timestamp = time();
        $params = [
            'folder' => $folder,
            'timestamp' => $timestamp,
        ];
        $signature = $this->sign($params, $config['api_secret']);

        $realPath = $file->getRealPath();
        if ($realPath === false) {
            throw new RuntimeException('Cloudinary upload failed.');
        }

        $response = $this->http()
            ->attach('file', fopen($realPath, 'r'), $file->getClientOriginalName() ?: 'upload')
            ->post($this->uploadUrl($config['cloud_name']), [
                'api_key' => $config['api_key'],
                'timestamp' => (string) $timestamp,
                'folder' => $folder,
                'signature' => $signature,
            ]);

        if (! $response->successful()) {
            throw new RuntimeException('Cloudinary upload failed.');
        }

        $url = $response->json('secure_url');
        $publicId = $response->json('public_id');
        if (! is_string($url) || $url === '' || ! is_string($publicId) || $publicId === '') {
            throw new RuntimeException('Cloudinary upload response invalid.');
        }

        return ['url' => $url, 'public_id' => $publicId];
    }

    public function deleteByUrl(string $url): bool
    {
        $publicId = $this->publicIdFromUrl($url);
        if ($publicId === null) {
            return false;
        }

        $config = $this->config();
        if ($config === null) {
            return false;
        }

        $timestamp = time();
        $params = [
            'public_id' => $publicId,
            'timestamp' => $timestamp,
        ];
        $signature = $this->sign($params, $config['api_secret']);

        $response = $this->http()->asForm()->post($this->destroyUrl($config['cloud_name']), [
            'public_id' => $publicId,
            'api_key' => $config['api_key'],
            'timestamp' => (string) $timestamp,
            'signature' => $signature,
        ]);

        return $response->successful();
    }

    public function publicIdFromUrl(string $url): ?string
    {
        $host = parse_url($url, PHP_URL_HOST);
        $path = parse_url($url, PHP_URL_PATH);
        if (! is_string($host) || ! str_contains($host, 'cloudinary.com') || ! is_string($path) || $path === '') {
            return null;
        }

        $marker = '/upload/';
        $pos = strpos($path, $marker);
        if ($pos === false) {
            return null;
        }

        $rest = substr($path, $pos + strlen($marker));
        $rest = preg_replace('#^v\d+/#', '', $rest);
        $rest = preg_replace('#\.[A-Za-z0-9]+$#', '', (string) $rest);
        $rest = trim((string) $rest, '/');

        return $rest !== '' ? $rest : null;
    }

    /**
     * @param  array<string,int|string>  $params
     */
    private function sign(array $params, string $apiSecret): string
    {
        ksort($params);
        $pairs = [];
        foreach ($params as $key => $value) {
            $pairs[] = $key.'='.$value;
        }

        return sha1(implode('&', $pairs).$apiSecret);
    }

    private function uploadUrl(string $cloudName): string
    {
        return "https://api.cloudinary.com/v1_1/{$cloudName}/image/upload";
    }

    private function destroyUrl(string $cloudName): string
    {
        return "https://api.cloudinary.com/v1_1/{$cloudName}/image/destroy";
    }

    private function http(): PendingRequest
    {
        return Http::timeout(20)->acceptJson();
    }
}
