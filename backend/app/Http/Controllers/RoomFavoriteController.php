<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;

class RoomFavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()
            ->favoriteRooms()
            ->pluck('rooms.id');

        return response()->json([
            'data' => $favorites,
        ]);
    }

    public function toggle(Request $request, Room $room)
    {
        $user = $request->user();

        $isFavorite = $user->favoriteRooms()
            ->where('rooms.id', $room->id)
            ->exists();

        if ($isFavorite) {
            $user->favoriteRooms()->detach($room->id);

            return response()->json([
                'message' => 'Ruangan dihapus dari favorit.',
                'is_favorite' => false,
            ]);
        }

        $user->favoriteRooms()->attach($room->id);

        return response()->json([
            'message' => 'Ruangan ditambahkan ke favorit.',
            'is_favorite' => true,
        ]);
    }
}