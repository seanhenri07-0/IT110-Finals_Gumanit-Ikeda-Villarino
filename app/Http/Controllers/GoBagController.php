<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGoBagItemRequest;
use App\Http\Requests\UpdateGoBagItemRequest;
use App\Models\GoBagItem;
use Illuminate\Http\Request;

class GoBagController extends Controller
{
    public function index()
    {
        $items = auth()->user()
            ->goBagItems()
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return inertia('go-bag/index', [
            'items' => $items,
        ]);
    }

    public function store(StoreGoBagItemRequest $request)
    {
        $validated = $request->validated();

        $request->user()->goBagItems()->create($validated);

        return back()->with('success', 'Go-Bag item added successfully.');
    }

    public function update(UpdateGoBagItemRequest $request, GoBagItem $goBagItem)
    {
        $validated = $request->validated();

        $ownedItem = $request->user()
            ->goBagItems()
            ->findOrFail($goBagItem->id);

        $ownedItem->update($validated);

        return back()->with('success', 'Go-Bag item updated successfully.');
    }

    public function destroy(Request $request, GoBagItem $goBagItem)
    {
        $ownedItem = $request->user()
            ->goBagItems()
            ->findOrFail($goBagItem->id);

        $ownedItem->delete();

        return back()->with('success', 'Go-Bag item deleted successfully.');
    }
}
