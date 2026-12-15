<?php

use App\Http\Controllers\GoBagController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\StoryController;
use Illuminate\Support\Facades\Route;

Route::get('/', [StoryController::class, 'index'])->name('home');

Route::middleware('auth')->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware('auth')->group(function () {
    Route::get('/locations', [LocationController::class, 'index'])
        ->name('locations.index');

    Route::get('/locations/search', [LocationController::class, 'search'])
        ->name('locations.search');

    Route::post('/locations', [LocationController::class, 'store'])
        ->name('locations.store');
    Route::post('/locations/default', [LocationController::class, 'selectDefault'])
        ->name('locations.default');
    Route::delete('/locations/{location}', [LocationController::class, 'destroy'])
        ->name('locations.destroy');
    Route::post('/locations/{location}/select', [LocationController::class, 'select'])
        ->name('locations.select');
    Route::get('/go-bag', [GoBagController::class, 'index'])
        ->name('go-bag.index');

    Route::post('/go-bag', [GoBagController::class, 'store'])
        ->name('go-bag.store');

    Route::patch('/go-bag/{goBagItem}', [GoBagController::class, 'update'])
        ->name('go-bag.update');

    Route::delete('/go-bag/{goBagItem}', [GoBagController::class, 'destroy'])
        ->name('go-bag.destroy');

});

require __DIR__.'/settings.php';
