<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GoBagItem extends Model
{
    protected $fillable = [
        'user_id',
        'item_name',
        'category',
        'quantity',
        'is_packed',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'is_packed' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
