<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoomResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $recentReservationsCount = (int) (
            $this->recent_reservations_count ?? 0
        );

        /*
         * demand_level sudah dihitung oleh RoomController
         * berdasarkan distribusi reservasi seluruh ruangan.
         */
        $demandLevel = $this->demand_level ?? 'low';

        return [
            'id' => $this->id,
            'room_code' => $this->room_code,
            'room_name' => $this->room_name,
            'building' => $this->building,
            'floor' => $this->floor,
            'capacity' => $this->capacity,
            'description' => $this->description,

            // Gambar utama lama
            'image' => $this->image,

            // Daftar multiple images
            'images' => $this->images ?? [],

            'status' => $this->status,

            // Jumlah reservasi disetujui sepanjang waktu
            'approved_reservations_count' => (int) (
                $this->approved_reservations_count ?? 0
            ),

            // Jumlah reservasi disetujui dalam 30 hari terakhir
            'recent_reservations_count' => $recentReservationsCount,

            // Tingkat permintaan berdasarkan distribusi aktual
            'demand_level' => $demandLevel,

            'facilities' => FacilityResource::collection(
                $this->whenLoaded('facilities')
            ),

            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
