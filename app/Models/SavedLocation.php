<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $user_id
 * @property string $place_name
 * @property float $latitude
 * @property float $longitude
 */
class SavedLocation extends Model
{
    protected $fillable = [
        'user_id',
        'place_name',
        'latitude',
        'longitude',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
