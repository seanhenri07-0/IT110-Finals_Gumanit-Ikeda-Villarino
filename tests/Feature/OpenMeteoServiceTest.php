<?php

namespace Tests\Feature;

use App\Services\OpenMeteoService;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class OpenMeteoServiceTest extends TestCase
{
    public function test_weather_service_retrieves_forecast_data(): void
    {
        Cache::flush();

        Http::fake([
            'api.open-meteo.com/v1/forecast*' => Http::response([
                'current' => [
                    'temperature_2m' => 28.5,
                    'precipitation' => 0.2,
                    'wind_speed_10m' => 12.0,
                    'weather_code' => 2,
                ],
                'daily' => [
                    'weather_code' => [2, 3],
                    'temperature_2m_max' => [31, 30],
                    'temperature_2m_min' => [24, 23],
                    'precipitation_sum' => [2.5, 4.0],
                ],
            ], 200),
        ]);

        $service = app(OpenMeteoService::class);

        $weather = $service->getWeather(8.94917, 125.54361);

        $this->assertEquals(28.5, $weather['current']['temperature_2m']);
        $this->assertEquals(31, $weather['daily']['temperature_2m_max'][0]);

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'api.open-meteo.com/v1/forecast');
        });
    }

    public function test_flood_service_retrieves_river_discharge_data(): void
    {
        Cache::flush();

        Http::fake([
            'flood-api.open-meteo.com/*' => Http::response([
                'daily' => [
                    'river_discharge' => [1005.93, 867.96, 725.11],
                ],
            ], 200),
        ]);

        $service = app(OpenMeteoService::class);

        $flood = $service->getFloodData(8.94917, 125.54361);

        $this->assertArrayHasKey('daily', $flood);
        $this->assertEquals(
            [1005.93, 867.96, 725.11],
            $flood['daily']['river_discharge']
        );

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'flood-api.open-meteo.com');
        });
    }

    public function test_geocoding_service_searches_for_locations(): void
    {
        Cache::flush();

        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [
                    [
                        'name' => 'Butuan',
                        'latitude' => 8.94917,
                        'longitude' => 125.54361,
                        'country' => 'Philippines',
                    ],
                ],
            ], 200),
        ]);

        $service = app(OpenMeteoService::class);

        $locations = $service->searchLocations('Butuan');

        $this->assertNotEmpty($locations);
        $this->assertEquals('Butuan', $locations[0]['name']);
        $this->assertEquals(8.94917, $locations[0]['latitude']);

        Http::assertSent(function ($request) {
            return str_contains(
                $request->url(),
                'geocoding-api.open-meteo.com'
            );
        });
    }

    public function test_weather_service_uses_cached_data(): void
    {
        Cache::flush();

        Http::fake([
            'api.open-meteo.com/v1/forecast*' => Http::response([
                'current' => [
                    'temperature_2m' => 28.5,
                    'precipitation' => 0.2,
                    'wind_speed_10m' => 12.0,
                    'weather_code' => 2,
                ],
                'daily' => [
                    'weather_code' => [2],
                    'temperature_2m_max' => [31],
                    'temperature_2m_min' => [24],
                    'precipitation_sum' => [2.5],
                ],
            ], 200),
        ]);

        $service = app(OpenMeteoService::class);

        $first = $service->getWeather(8.94917, 125.54361);
        $second = $service->getWeather(8.94917, 125.54361);

        $this->assertEquals($first, $second);

        Http::assertSentCount(1);
    }

    public function test_flood_service_uses_cached_data(): void
    {
        Cache::flush();

        Http::fake([
            'flood-api.open-meteo.com/*' => Http::response([
                'daily' => [
                    'river_discharge' => [1005.93, 867.96, 725.11],
                ],
            ], 200),
        ]);

        $service = app(OpenMeteoService::class);

        $first = $service->getFloodData(8.94917, 125.54361);
        $second = $service->getFloodData(8.94917, 125.54361);

        $this->assertEquals($first, $second);

        Http::assertSentCount(1);
    }

    public function test_geocoding_service_uses_cached_data(): void
    {
        Cache::flush();

        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [
                    [
                        'name' => 'Butuan',
                        'latitude' => 8.94917,
                        'longitude' => 125.54361,
                        'country' => 'Philippines',
                    ],
                ],
            ], 200),
        ]);

        $service = app(OpenMeteoService::class);

        $first = $service->searchLocations('Butuan');
        $second = $service->searchLocations('Butuan');

        $this->assertEquals($first, $second);

        Http::assertSentCount(1);
    }

    public function test_weather_service_uses_fallback_when_api_fails(): void
    {
        Cache::flush();

        $latitude = 8.94917;
        $longitude = 125.54361;
        $key = 'weather_'.md5($latitude.'_'.$longitude);

        Cache::put($key.'_fallback', [
            'current' => [
                'temperature_2m' => 25.1,
                'precipitation' => 0.0,
                'wind_speed_10m' => 10.0,
                'weather_code' => 1,
            ],
            'daily' => [
                'temperature_2m_max' => [30],
                'temperature_2m_min' => [23],
            ],
        ]);

        Http::fake([
            'api.open-meteo.com/v1/forecast*' => Http::response([], 503),
        ]);

        $service = app(OpenMeteoService::class);

        $weather = $service->getWeather($latitude, $longitude);

        $this->assertEquals(
            25.1,
            $weather['current']['temperature_2m']
        );
    }

    public function test_flood_service_uses_fallback_when_api_fails(): void
    {
        Cache::flush();

        $latitude = 8.94917;
        $longitude = 125.54361;
        $key = 'flood_'.md5($latitude.'_'.$longitude);

        Cache::put($key.'_fallback', [
            'daily' => [
                'river_discharge' => [1005.93, 867.96, 725.11],
            ],
        ]);

        Http::fake([
            'flood-api.open-meteo.com/*' => Http::response([], 503),
        ]);

        $service = app(OpenMeteoService::class);

        $flood = $service->getFloodData($latitude, $longitude);

        $this->assertEquals(
            [1005.93, 867.96, 725.11],
            $flood['daily']['river_discharge']
        );
    }

    public function test_geocoding_service_uses_fallback_when_api_fails(): void
    {
        Cache::flush();

        $query = 'Butuan';
        $key = 'geocoding_'.md5(strtolower(trim($query)));

        Cache::put($key.'_fallback', [
            [
                'name' => 'Butuan',
                'latitude' => 8.94917,
                'longitude' => 125.54361,
                'country' => 'Philippines',
            ],
        ]);

        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([], 503),
        ]);

        $service = app(OpenMeteoService::class);

        $locations = $service->searchLocations($query);

        $this->assertNotEmpty($locations);
        $this->assertEquals('Butuan', $locations[0]['name']);
    }
}
