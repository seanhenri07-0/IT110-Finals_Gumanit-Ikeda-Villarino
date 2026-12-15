<?php

namespace Tests\Feature;

use App\Models\SavedLocation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class LocationTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_save_a_location(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/locations', [
            'place_name' => 'Butuan City',
            'latitude' => 8.94917,
            'longitude' => 125.54361,
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('saved_locations', [
            'user_id' => $user->id,
            'place_name' => 'Butuan City',
        ]);
    }

    public function test_location_requires_valid_input(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/locations', [
            'place_name' => '',
            'latitude' => 150,
            'longitude' => -200,
        ]);

        $response->assertSessionHasErrors([
            'place_name',
            'latitude',
            'longitude',
        ]);

        $this->assertDatabaseCount('saved_locations', 0);
    }

    public function test_user_can_delete_their_saved_location(): void
    {
        $user = User::factory()->create();

        $location = SavedLocation::create([
            'user_id' => $user->id,
            'place_name' => 'Butuan City',
            'latitude' => 8.94917,
            'longitude' => 125.54361,
        ]);

        $response = $this->actingAs($user)
            ->delete('/locations/'.$location->id);

        $response->assertRedirect();

        $this->assertDatabaseMissing('saved_locations', [
            'id' => $location->id,
        ]);
    }

    public function test_user_cannot_delete_another_users_location(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $location = SavedLocation::create([
            'user_id' => $owner->id,
            'place_name' => 'Butuan City',
            'latitude' => 8.94917,
            'longitude' => 125.54361,
        ]);

        $response = $this->actingAs($otherUser)
            ->delete('/locations/'.$location->id);

        $response->assertNotFound();

        $this->assertDatabaseHas('saved_locations', [
            'id' => $location->id,
            'user_id' => $owner->id,
        ]);
    }

    public function test_user_can_only_view_their_own_saved_locations(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        SavedLocation::create([
            'user_id' => $userA->id,
            'place_name' => 'Butuan City',
            'latitude' => 8.94917,
            'longitude' => 125.54361,
        ]);

        SavedLocation::create([
            'user_id' => $userB->id,
            'place_name' => 'Bayugan City',
            'latitude' => 8.71333,
            'longitude' => 125.74806,
        ]);

        $this->withoutVite();

        $response = $this->actingAs($userB)->get('/locations');

        $response->assertOk();

        $response->assertInertia(fn ($page) => $page
            ->where('locations.current_page', 1)
            ->where('locations.data.0.place_name', 'Bayugan City')
            ->has('locations.data', 1)
        );
    }

    public function test_guest_cannot_access_saved_locations(): void
    {
        $response = $this->get('/locations');

        $response->assertRedirect('/login');
    }

    public function test_authenticated_user_can_search_locations(): void
    {
        $user = User::factory()->create();

        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [
                    [
                        'name' => 'Butuan',
                        'latitude' => 8.94917,
                        'longitude' => 125.54361,
                        'country' => 'Philippines',
                        'admin1' => 'Agusan del Norte',
                    ],
                ],
            ], 200),
        ]);

        $response = $this->actingAs($user)
            ->getJson('/locations/search?query=Butuan');

        $response->assertOk()
            ->assertJsonPath('locations.0.name', 'Butuan')
            ->assertJsonPath('locations.0.country', 'Philippines');

        Http::assertSent(function ($request) {
            return str_contains(
                $request->url(),
                'geocoding-api.open-meteo.com'
            );
        });
    }

    public function test_location_search_handles_api_failure(): void
    {
        $user = User::factory()->create();

        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'error' => true,
                'reason' => 'Service unavailable',
            ], 503),
        ]);

        $response = $this->actingAs($user)
            ->getJson('/locations/search?query=Butuan');

        $response->assertStatus(503)
            ->assertJsonStructure([
                'message',
            ]);
    }

    public function test_authenticated_user_can_select_their_own_saved_location(): void
    {
        $user = User::factory()->create();

        $location = SavedLocation::create([
            'user_id' => $user->id,
            'place_name' => 'Cebu City',
            'latitude' => 10.3157,
            'longitude' => 123.8854,
        ]);

        $response = $this->actingAs($user)
            ->post('/locations/'.$location->id.'/select');

        $response->assertRedirect(route('home'));

        $response->assertSessionHas(
            'selected_location_id',
            $location->id
        );
    }

    public function test_user_cannot_select_another_users_location(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $location = SavedLocation::create([
            'user_id' => $owner->id,
            'place_name' => 'Cebu City',
            'latitude' => 10.3157,
            'longitude' => 123.8854,
        ]);

        $response = $this->actingAs($otherUser)
            ->post('/locations/'.$location->id.'/select');

        $response->assertNotFound();

        $this->assertDatabaseHas('saved_locations', [
            'id' => $location->id,
            'user_id' => $owner->id,
        ]);
    }

    public function test_homepage_falls_back_to_butuan_when_selected_location_is_deleted(): void
    {
        $user = User::factory()->create();

        $location = SavedLocation::create([
            'user_id' => $user->id,
            'place_name' => 'Cebu City',
            'latitude' => 10.3157,
            'longitude' => 123.8854,
        ]);

        $this->actingAs($user);

        $this->withSession([
            'selected_location_id' => $location->id,
        ]);

        $this->delete('/locations/'.$location->id);

        $this->assertDatabaseMissing('saved_locations', [
            'id' => $location->id,
        ]);

        $this->withoutVite();

        $response = $this->get('/');

        $response->assertOk();

        $response->assertInertia(fn ($page) => $page
            ->where('location.name', 'Butuan City')
            ->where('location.is_default', true)
            ->where('location.selected_id', null)
        );

        $response->assertSessionMissing('selected_location_id');
    }
}
