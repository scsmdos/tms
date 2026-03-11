<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/login', [\App\Http\Controllers\Api\AuthController::class, 'login']);

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/sync-locations', [\App\Http\Controllers\Api\LocationSyncController::class, 'sync']);
Route::get('/employee-history/{id}', [\App\Http\Controllers\Api\LocationSyncController::class, 'history']);
Route::get('/employee-sessions/{id}', [\App\Http\Controllers\Api\LocationSyncController::class, 'sessions']);

Route::get('/dashboard-data', function () {
    $employees = \App\Models\User::where('role', 'employee')
        ->with(['locations' => function($query) {
            $query->latest('timestamp')->take(1);
        }])
        ->get();
    return response()->json($employees);
});

Route::post('/users', [\App\Http\Controllers\Api\UserController::class, 'store']);
Route::put('/users/{id}', [\App\Http\Controllers\Api\UserController::class, 'update']);
Route::delete('/users/{id}', [\App\Http\Controllers\Api\UserController::class, 'destroy']);

