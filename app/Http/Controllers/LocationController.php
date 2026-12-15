<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLocationRequest;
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
            ->paginate(10)
            ->withQueryString();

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

    public function store(StoreLocationRequest $request)
    {
        $validated = $request->validated();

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

    public function select(Request $request, SavedLocation $location)
    {
        $ownedLocation = $request->user()
            ->savedLocations()
            ->findOrFail($location->id);

        $request->session()->put('selected_location_id', $ownedLocation->id);

        return redirect()->route('home')
            ->with('success', 'Location selected successfully.');
    }

    public function selectDefault(Request $request)
    {
        $request->session()->forget('selected_location_id');

        return redirect()->route('home')
            ->with('success', 'Returned to default location: Butuan City.');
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
