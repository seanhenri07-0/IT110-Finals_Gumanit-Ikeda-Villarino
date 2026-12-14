<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class StoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_story_page_loads_with_default_location(): void
    {
        $this->withoutVite();

        $response = $this->get('/');

        $response->assertOk();

        $response->assertInertia(fn ($page) => $page
            ->component('story/index')
            ->where('location.name', 'Butuan City')
            ->where('location.latitude', 8.94917)
            ->where('location.longitude', 125.54361)
        );
    }

    public function test_story_page_receives_weather_and_flood_data(): void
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

            'flood-api.open-meteo.com/*' => Http::response([
                'daily' => [
                    'river_discharge' => [1005.93, 867.96],
                ],
            ], 200),
        ]);

        $this->withoutVite();

        $response = $this->get('/');

        $response->assertOk();

        $response->assertInertia(fn ($page) => $page
            ->has('weather.current')
            ->where('weather.current.temperature_2m', 28.5)
            ->has('flood.daily.river_discharge')
            ->where('flood.daily.river_discharge.0', 1005.93)
        );
    }

    public function test_story_page_loads_when_apis_are_unavailable(): void
    {
        Cache::flush();

        Http::fake([
            'api.open-meteo.com/*' => Http::response([], 503),
            'flood-api.open-meteo.com/*' => Http::response([], 503),
        ]);

        $this->withoutVite();

        $response = $this->get('/');

        $response->assertOk();

        $response->assertInertia(fn ($page) => $page
            ->where('location.name', 'Butuan City')
            ->where('weather', null)
            ->where('flood', null)
        );
    }
}
