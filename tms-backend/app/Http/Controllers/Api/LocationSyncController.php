<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\TrackingLocation;

class LocationSyncController extends Controller
{
    public function sync(Request $request)
    {
        $request->validate([
            'username' => 'required|string|exists:users,username',
            'locations' => 'required|array',
            'locations.*.lat' => 'required|numeric',
            'locations.*.lng' => 'required|numeric',
            'locations.*.ts' => 'required|numeric',
            'locations.*.speed' => 'nullable|numeric',
        ]);

        $user = User::where('username', $request->username)->first();

        $inserts = [];
        foreach ($request->locations as $loc) {
            $inserts[] = [
                'user_id' => $user->id,
                'latitude' => $loc['lat'],
                'longitude' => $loc['lng'],
                'speed' => $loc['speed'] ?? null,
                'battery_level' => $loc['battery'] ?? null,
                'accuracy' => $loc['accuracy'] ?? null,
                'timestamp' => $loc['ts'],
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        TrackingLocation::insert($inserts);

        // Update user status
        if ($request->has('status')) {
            $user->update(['status' => $request->status]);
        } elseif (count($inserts) > 0) {
            $user->update(['status' => 'ONLINE']);
        }

        return response()->json([
            'status' => 'success',
            'message' => count($inserts) . ' locations synced successfully.'
        ]);
    }

    public function history($id, Request $request)
    {
        $date = $request->query('date', now()->toDateString());
        $locations = TrackingLocation::where('user_id', $id)
            ->whereDate('created_at', $date)
            ->orderBy('timestamp', 'asc')
            ->get();

        return response()->json($locations);
    }

    public function sessions($id)
    {
        $sessions = TrackingLocation::where('user_id', $id)
            ->selectRaw('DATE(created_at) as date, COUNT(*) as points, MIN(timestamp) as start_time, MAX(timestamp) as end_time, AVG(speed) as avg_speed')
            ->groupBy('date')
            ->orderBy('date', 'desc')
            ->get();

        return response()->json($sessions);
    }
}
