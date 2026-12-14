<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class OpenMeteoService
{
    public function searchLocations(string $query): array
    {
        $cacheKey = 'geocoding_'.md5(strtolower(trim($query)));
        $fallbackKey = $cacheKey.'_fallback';

        try {
            $locations = Cache::remember($cacheKey, now()->addHours(24), function () use ($query) {
                $response = Http::timeout(10)
                    ->get('https://geocoding-api.open-meteo.com/v1/search', [
                        'name' => $query,
                        'count' => 10,
                        'language' => 'en',
                        'format' => 'json',
                        'countryCode' => 'PH',
                    ]);

                $response->throw();

                return $response->json('results', []);
            });

            Cache::forever($fallbackKey, $locations);

            return $locations;

        } catch (\Throwable $exception) {
            $fallback = Cache::get($fallbackKey);

            if ($fallback !== null) {
                return $fallback;
            }

            throw $exception;
        }
    }

    public function getWeather(float $latitude, float $longitude): array
    {
        $cacheKey = 'weather_'.md5($latitude.'_'.$longitude);
        $fallbackKey = $cacheKey.'_fallback';

        try {
            $weather = Cache::remember($cacheKey, now()->addMinutes(30), function () use ($latitude, $longitude) {
                $response = Http::timeout(15)
                    ->get('https://api.open-meteo.com/v1/forecast', [
                        'latitude' => $latitude,
                        'longitude' => $longitude,
                        'current' => [
                            'temperature_2m',
                            'precipitation',
                            'wind_speed_10m',
                            'weather_code',
                        ],
                        'daily' => [
                            'weather_code',
                            'temperature_2m_max',
                            'temperature_2m_min',
                            'precipitation_sum',
                        ],
                        'forecast_days' => 7,
                        'timezone' => 'auto',
                    ]);

                $response->throw();

                return $response->json();
            });

            Cache::forever($fallbackKey, $weather);

            return $weather;

        } catch (\Throwable $exception) {
            $fallback = Cache::get($fallbackKey);

            if ($fallback !== null) {
                return $fallback;
            }

            throw $exception;
        }
    }

    public function getFloodData(float $latitude, float $longitude): array
    {
        $cacheKey = 'flood_'.md5($latitude.'_'.$longitude);
        $fallbackKey = $cacheKey.'_fallback';

        try {
            $flood = Cache::remember($cacheKey, now()->addHour(), function () use ($latitude, $longitude) {
                $response = Http::timeout(15)
                    ->get('https://flood-api.open-meteo.com/v1/flood', [
                        'latitude' => $latitude,
                        'longitude' => $longitude,
                        'daily' => [
                            'river_discharge',
                        ],
                        'forecast_days' => 7,
                        'timezone' => 'Asia/Manila',
                    ]);

                $response->throw();

                return $response->json();
            });

            Cache::forever($fallbackKey, $flood);

            return $flood;

        } catch (\Throwable $exception) {
            $fallback = Cache::get($fallbackKey);

            if ($fallback !== null) {
                return $fallback;
            }

            throw $exception;
        }
    }
}
