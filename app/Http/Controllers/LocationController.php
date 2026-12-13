<?php
namespace App\Http\Controllers;

use App\Models\SavedLocation;
use App\Services\OpenMeteoService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LocationController extends Controller
{
    public function index()
    {
        $locations = Auth::user()
            ->savedLocations()
            ->latest()
            ->get();

        return inertia('locations/index', [
            'locations' => $locations,
        ]);
    }

public function search(Request $request, OpenMeteoService $openMeteo)
{
    $validated = $request->validate([
        'query' => ['required', 'string', 'min:2', 'max:100'],
    ]);

    try {
        $locations = $openMeteo->searchLocations($validated['query']);

        return response()->json([
            'locations' => $locations,
        ]);
    } catch (\Throwable $exception) {
        return response()->json([
            'message' => 'Location search is temporarily unavailable. Please try again.',
        ], 503);
    }
}

public function store(Request $request)
{
    $validated = $request->validate([
        'place_name' => ['required', 'string', 'max:255'],
        'latitude' => ['required', 'numeric', 'between:-90,90'],
        'longitude' => ['required', 'numeric', 'between:-180,180'],
    ]);

    $location = $request->user()->savedLocations()->firstOrCreate(
        [
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
        ],
        [
            'place_name' => $validated['place_name'],
        ]
    );

    return back()->with('success', 'Location saved successfully.');
}

public function destroy(SavedLocation $location)
{
    $ownedLocation = request()->user()
        ->savedLocations()
        ->findOrFail($location->id);

    $ownedLocation->delete();

    return back()->with('success', 'Location removed successfully.');
}

}
