<?php

namespace App\Http\Controllers;

use App\Services\OpenMeteoService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoryController extends Controller
{
    public function __construct(
        private OpenMeteoService $openMeteo
    ) {}

    public function index(Request $request): Response
    {
        $selectedLocation = null;
        $user = $request->user();

        if ($user) {
            $selectedLocationId = $request->session()->get('selected_location_id');

            if ($selectedLocationId) {
                $selectedLocation = $user->savedLocations()
                    ->whereKey($selectedLocationId)
                    ->first();
            }

            if (! $selectedLocation) {
                $request->session()->forget('selected_location_id');
            }
        }

        $latitude = $selectedLocation
            ? (float) $selectedLocation->latitude
            : 8.94917;

        $longitude = $selectedLocation
            ? (float) $selectedLocation->longitude
            : 125.54361;

        $locationName = $selectedLocation
            ? $selectedLocation->place_name
            : 'Butuan City';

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

        $savedLocations = $user
            ? $user->savedLocations()
                ->orderBy('place_name')
                ->get(['id', 'place_name'])
            : [];

        return Inertia::render('story/index', [
            'location' => [
                'name' => $locationName,
                'latitude' => $latitude,
                'longitude' => $longitude,
                'is_default' => ! $selectedLocation,
                'selected_id' => $selectedLocation?->id,
            ],
            'savedLocations' => $savedLocations,
            'weather' => $weather,
            'flood' => $flood,
        ]);
    }
}
