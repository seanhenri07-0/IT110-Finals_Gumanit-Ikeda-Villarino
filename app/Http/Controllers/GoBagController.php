<?php

namespace App\Http\Controllers;

use App\Models\GoBagItem;
use Illuminate\Http\Request;

class GoBagController extends Controller
{
    public function index()
    {
        $items = auth()->user()
            ->goBagItems()
            ->latest()
            ->get();

        return inertia('go-bag/index', [
            'items' => $items,
        ]);
    }

public function store(Request $request)
{
    $validated = $request->validate([
        'item_name' => ['required', 'string', 'max:255'],
        'category' => ['required', 'string', 'max:100'],
        'quantity' => ['required', 'integer', 'min:1', 'max:1000'],
    ]);

    $request->user()->goBagItems()->create($validated);

    return back()->with('success', 'Go-Bag item added successfully.');
}

public function update(Request $request, GoBagItem $goBagItem)
{
    $validated = $request->validate([
        'item_name' => ['sometimes', 'required', 'string', 'max:255'],
        'category' => ['sometimes', 'required', 'string', 'max:100'],
        'quantity' => ['sometimes', 'required', 'integer', 'min:1', 'max:1000'],
        'is_packed' => ['sometimes', 'required', 'boolean'],
    ]);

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
