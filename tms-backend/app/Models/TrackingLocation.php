<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TrackingLocation extends Model
{
    protected $fillable = [
        'user_id',
        'latitude',
        'longitude',
        'speed',
        'battery_level',
        'accuracy',
        'timestamp'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
