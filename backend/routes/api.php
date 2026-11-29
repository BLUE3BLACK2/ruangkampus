<?php

use App\Http\Controllers\PublicRoomDemandController;
use App\Http\Controllers\Admin\RoomAnalyticsController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminReservationController;
use App\Http\Controllers\FacilityController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\RoomController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RoomAssistantController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\RoomFavoriteController;

Route::get('/test', function () {
    return response()->json([
        'success' => true,
        'message' => 'API RuangKuliah berhasil terhubung!',
        'application' => 'RuangKuliah'
    ]);
});

// Authentication
Route::post('/register', [AuthController::class, 'register'])->middleware('turnstile');
Route::post('/login', [AuthController::class, 'login'])->middleware(['throttle:10,1', 'turnstile']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
    Route::put('/me/password', [AuthController::class, 'updatePassword']);

    // Room favorites
    Route::get('/room-favorites', [RoomFavoriteController::class, 'index']);
    Route::post('/room-favorites/{room}/toggle', [RoomFavoriteController::class, 'toggle']);

    // Reservations (pengguna yang login)
    Route::get('/reservations', [ReservationController::class, 'index']);
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::get('/reservations/{reservation}', [ReservationController::class, 'show']);
    Route::patch('/reservations/{reservation}/cancel', [ReservationController::class, 'cancel']);
});

// Public room routes
Route::get('/rooms/popular', [RoomController::class, 'popular']);
Route::get('/rooms', [RoomController::class, 'index']);
Route::get('/rooms/{room}', [RoomController::class, 'show']);

// Public facility routes
Route::get('/facilities', [FacilityController::class, 'index']);

// Public room demand indicator
Route::get('/room-demand', [PublicRoomDemandController::class, 'index']);

Route::middleware('auth:sanctum')
    ->prefix('room-assistant')
    ->controller(RoomAssistantController::class)
    ->group(function () {
        Route::post('/recommendations', 'recommendations')
            ->middleware('throttle:20,1');

        Route::post('/ask', 'ask')
            ->middleware('throttle:5,1');
    });

// Admin routes
Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    // Admin analytics
    Route::prefix('admin/analytics')
        ->controller(RoomAnalyticsController::class)
        ->group(function () {
            Route::get('/overview', 'overview');
            Route::get('/predictions', 'predictions');
            Route::post('/insights', 'generateInsights')
                ->middleware('throttle:5,1');

            // Room demand heatmap
            Route::get('/heatmap', 'heatmap');
        });

    // Room management
    Route::get('/admin/rooms', [RoomController::class, 'adminIndex']);
    Route::post('/rooms', [RoomController::class, 'store']);
    Route::put('/rooms/{room}', [RoomController::class, 'update']);
    Route::patch('/rooms/{room}', [RoomController::class, 'update']);
    Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);

    // Facility management
    Route::get('/facilities/{facility}', [FacilityController::class, 'show']);
    Route::post('/facilities', [FacilityController::class, 'store']);
    Route::put('/facilities/{facility}', [FacilityController::class, 'update']);
    Route::patch('/facilities/{facility}', [FacilityController::class, 'update']);
    Route::delete('/facilities/{facility}', [FacilityController::class, 'destroy']);
    Route::put('/facilities/{facility}/rooms', [FacilityController::class, 'syncRooms']);

    // User management
    Route::get('/admin/users', [UserController::class, 'index']);
    Route::post('/admin/users', [UserController::class, 'store']);
    Route::get('/admin/users/{user}', [UserController::class, 'show']);
    Route::put('/admin/users/{user}', [UserController::class, 'update']);
    Route::patch('/admin/users/{user}', [UserController::class, 'update']);
    Route::delete('/admin/users/{user}', [UserController::class, 'destroy']);

    // Reservation management
    Route::get('/admin/reservations', [AdminReservationController::class, 'index']);
    Route::patch('/admin/reservations/{reservation}/approve', [AdminReservationController::class, 'approve']);
    Route::patch('/admin/reservations/{reservation}/reject', [AdminReservationController::class, 'reject']);
});