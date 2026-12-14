<?php

namespace Tests\Feature;

use App\Models\GoBagItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GoBagTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_add_a_go_bag_item(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/go-bag', [
            'item_name' => 'Flashlight',
            'category' => 'Emergency Tools',
            'quantity' => 2,
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('go_bag_items', [
            'user_id' => $user->id,
            'item_name' => 'Flashlight',
            'category' => 'Emergency Tools',
            'quantity' => 2,
            'is_packed' => false,
        ]);
    }

    public function test_go_bag_item_requires_valid_input(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/go-bag', [
            'item_name' => '',
            'category' => '',
            'quantity' => 0,
        ]);

        $response->assertSessionHasErrors([
            'item_name',
            'category',
            'quantity',
        ]);

        $this->assertDatabaseCount('go_bag_items', 0);
    }

    public function test_user_can_update_their_go_bag_item(): void
    {
        $user = User::factory()->create();

        $item = GoBagItem::create([
            'user_id' => $user->id,
            'item_name' => 'Flashlight',
            'category' => 'Emergency Tools',
            'quantity' => 1,
            'is_packed' => false,
        ]);

        $response = $this->actingAs($user)->patch(
            "/go-bag/{$item->id}",
            [
                'quantity' => 2,
                'is_packed' => true,
            ]
        );

        $response->assertRedirect();

        $this->assertDatabaseHas('go_bag_items', [
            'id' => $item->id,
            'quantity' => 2,
            'is_packed' => true,
        ]);
    }

    public function test_user_can_delete_their_go_bag_item(): void
    {
        $user = User::factory()->create();

        $item = GoBagItem::create([
            'user_id' => $user->id,
            'item_name' => 'Flashlight',
            'category' => 'Emergency Tools',
            'quantity' => 1,
            'is_packed' => false,
        ]);

        $response = $this->actingAs($user)->delete(
            "/go-bag/{$item->id}"
        );

        $response->assertRedirect();

        $this->assertDatabaseMissing('go_bag_items', [
            'id' => $item->id,
        ]);
    }

    public function test_user_cannot_update_another_users_go_bag_item(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $item = GoBagItem::create([
            'user_id' => $owner->id,
            'item_name' => 'Flashlight',
            'category' => 'Emergency Tools',
            'quantity' => 1,
            'is_packed' => false,
        ]);

        $response = $this->actingAs($otherUser)->patch(
            "/go-bag/{$item->id}",
            ['quantity' => 5]
        );

        $response->assertNotFound();

        $this->assertDatabaseHas('go_bag_items', [
            'id' => $item->id,
            'user_id' => $owner->id,
            'quantity' => 1,
        ]);
    }

    public function test_authenticated_user_can_view_their_go_bag_items(): void
    {
        $user = User::factory()->create();

        GoBagItem::create([
            'user_id' => $user->id,
            'item_name' => 'First Aid Kit',
            'category' => 'Medical',
            'quantity' => 1,
            'is_packed' => false,
        ]);

        $this->withoutVite();

        $response = $this->actingAs($user)->get('/go-bag');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('items.current_page', 1)
            ->where('items.data.0.item_name', 'First Aid Kit')
            ->has('items.data', 1)
        );
    }

    public function test_user_cannot_delete_another_users_go_bag_item(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $item = GoBagItem::create([
            'user_id' => $owner->id,
            'item_name' => 'Emergency Water',
            'category' => 'Food and Water',
            'quantity' => 3,
            'is_packed' => false,
        ]);

        $response = $this->actingAs($otherUser)
            ->delete('/go-bag/'.$item->id);

        $response->assertNotFound();

        $this->assertDatabaseHas('go_bag_items', [
            'id' => $item->id,
            'user_id' => $owner->id,
        ]);
    }

    public function test_user_can_only_view_their_own_go_bag_items(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        GoBagItem::create([
            'user_id' => $userA->id,
            'item_name' => 'Flashlight',
            'category' => 'Tools',
            'quantity' => 1,
            'is_packed' => false,
        ]);

        GoBagItem::create([
            'user_id' => $userB->id,
            'item_name' => 'First Aid Kit',
            'category' => 'Medical',
            'quantity' => 1,
            'is_packed' => true,
        ]);

        $this->withoutVite();

        $response = $this->actingAs($userB)->get('/go-bag');

        $response->assertOk();

        $response->assertInertia(fn ($page) => $page
            ->where('items.current_page', 1)
            ->where('items.data.0.item_name', 'First Aid Kit')
            ->has('items.data', 1)
        );
    }

    public function test_guest_cannot_access_go_bag(): void
    {
        $response = $this->get('/go-bag');

        $response->assertRedirect('/login');
    }
}
