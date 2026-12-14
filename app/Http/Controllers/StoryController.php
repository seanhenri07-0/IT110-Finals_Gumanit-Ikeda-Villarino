<?php

namespace App\Http\Controllers;

use App\Services\OpenMeteoService;
use Inertia\Inertia;
use Inertia\Response;

class StoryController extends Controller
{
    public function __construct(
        private OpenMeteoService $openMeteo
    ) {}

    public function index(): Response
    {
        $latitude = 8.94917;
        $longitude = 125.54361;

        try {
            $weather = $this->openMeteo->getWeather(
                $latitude,
                $longitude
            );
        } catch (\Throwable $exception) {
            $weather = null;
        }

        try {
            $flood = $this->openMeteo->getFloodData(
                $latitude,
                $longitude
            );
        } catch (\Throwable $exception) {
            $flood = null;
        }

        return Inertia::render('story/index', [
            'location' => [
                'name' => 'Butuan City',
                'latitude' => $latitude,
                'longitude' => $longitude,
                'is_default' => true,
            ],
            'weather' => $weather,
            'flood' => $flood,
        ]);
    }
}
