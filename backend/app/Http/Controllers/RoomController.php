<?php

namespace App\Http\Controllers;

use App\Http\Resources\RoomResource;
use App\Models\Room;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

class RoomController extends Controller
{
    /**
     * Reservasi disetujui dalam 30 hari terakhir,
     * termasuk hari ini.
     */
    private function recentReservationsQuery(Builder $query): Builder
    {
        return $query
            ->where('status', 'approved')
            ->whereDate(
                'reservation_date',
                '>=',
                now()->subDays(29)->toDateString()
            )
            ->whereDate(
                'reservation_date',
                '<=',
                now()->toDateString()
            );
    }

    /**
     * Aturan validasi untuk daftar ruangan.
     */
    private function indexRules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(Room::STATUSES)],
            'min_capacity' => ['nullable', 'integer', 'between:1,1000'],
            'per_page' => ['nullable', 'integer', 'between:1,100'],
        ];
    }

    /**
     * Menghitung tingkat permintaan berdasarkan distribusi
     * reservasi 30 hari terakhir seluruh ruangan tersedia.
     *
     * 25% teratas  : tinggi
     * 35% berikutnya: sedang
     * Sisanya       : rendah
     *
     * Ruangan dengan jumlah reservasi sama akan mendapatkan
     * tingkat permintaan yang sama.
     */
    private function applyDemandLevels(Collection $rooms): void
    {
        if ($rooms->isEmpty()) {
            return;
        }

        $allAvailableRooms = Room::query()
            ->where('status', 'available')
            ->withCount([
                'reservations as recent_reservations_count' =>
                    fn ($q) => $this->recentReservationsQuery($q),
            ])
            ->get(['id']);

        if ($allAvailableRooms->isEmpty()) {
            foreach ($rooms as $room) {
                $room->setAttribute('demand_level', 'low');
            }

            return;
        }

        $sortedCounts = $allAvailableRooms
            ->pluck('recent_reservations_count')
            ->map(fn ($count) => (int) $count)
            ->sortDesc()
            ->values();

        $totalRooms = $sortedCounts->count();

        $highestCount = $sortedCounts->first();
        $lowestCount = $sortedCounts->last();

        /*
         * Jika seluruh ruangan memiliki jumlah reservasi sama,
         * jangan langsung menganggap semuanya tinggi.
         */
        if ($highestCount === $lowestCount) {
            $sameLevel = $highestCount === 0 ? 'low' : 'medium';

            foreach ($rooms as $room) {
                $room->setAttribute(
                    'demand_level',
                    $sameLevel
                );
            }

            return;
        }

        $highPosition = max(
            1,
            (int) ceil($totalRooms * 0.25)
        );

        $mediumPosition = max(
            $highPosition,
            (int) ceil($totalRooms * 0.60)
        );

        $highThreshold = (int) $sortedCounts->get(
            min($highPosition - 1, $totalRooms - 1)
        );

        $mediumThreshold = (int) $sortedCounts->get(
            min($mediumPosition - 1, $totalRooms - 1)
        );

        foreach ($rooms as $room) {
            $count = (int) (
                $room->recent_reservations_count ?? 0
            );

            if ($count === 0) {
                $level = 'low';
            } elseif (
                $highThreshold > $mediumThreshold
                && $count >= $highThreshold
            ) {
                $level = 'high';
            } elseif ($count >= $mediumThreshold) {
                $level = 'medium';
            } else {
                $level = 'low';
            }

            $room->setAttribute('demand_level', $level);
        }
    }

    /**
     * Query yang digunakan daftar ruangan publik dan admin.
     */
    private function indexQuery(
        Request $request,
        bool $public = false,
        bool $codeOnly = false
    ) {
        $validated = $request->validate($this->indexRules());

        $rooms = Room::query()
            ->with('facilities')
            ->withCount([
                'reservations as approved_reservations_count' =>
                    fn ($q) => $q->where('status', 'approved'),

                'reservations as recent_reservations_count' =>
                    fn ($q) => $this->recentReservationsQuery($q),
            ])
            ->when(
                $public,
                fn ($q) => $q->where('status', 'available')
            )
            ->when(
                filled($validated['search'] ?? null),
                function ($query) use ($validated, $codeOnly) {
                    $term = '%' . $validated['search'] . '%';

                    if ($codeOnly) {
                        $query->where(
                            'room_code',
                            'like',
                            $term
                        );
                    } else {
                        $query->where(fn ($q) => $q
                            ->where('room_code', 'like', $term)
                            ->orWhere('room_name', 'like', $term)
                            ->orWhere('building', 'like', $term)
                        );
                    }
                }
            )
            ->when(
                filled($validated['status'] ?? null),
                fn ($q) => $q->where(
                    'status',
                    $validated['status']
                )
            )
            ->when(
                filled($validated['min_capacity'] ?? null),
                fn ($q) => $q->where(
                    'capacity',
                    '>=',
                    $validated['min_capacity']
                )
            )
            ->latest('id')
            ->paginate($validated['per_page'] ?? 10)
            ->withQueryString();

        /*
         * Tingkat permintaan dihitung berdasarkan seluruh ruangan,
         * bukan hanya ruangan pada halaman pagination saat ini.
         */
        $this->applyDemandLevels(
            $rooms->getCollection()
        );

        return $rooms;
    }

    /**
     * Daftar ruangan publik.
     */
    public function index(Request $request)
    {
        return RoomResource::collection(
            $this->indexQuery($request, true)
        );
    }

    /**
     * Top 3 ruangan berdasarkan reservasi disetujui
     * dalam 30 hari terakhir.
     */
    public function popular()
    {
        $rooms = Room::query()
            ->with('facilities')
            ->withCount([
                'reservations as approved_reservations_count' =>
                    fn ($q) => $q->where('status', 'approved'),

                'reservations as recent_reservations_count' =>
                    fn ($q) => $this->recentReservationsQuery($q),
            ])
            ->where('status', 'available')
            ->orderByDesc('recent_reservations_count')
            ->orderByDesc('approved_reservations_count')
            ->take(3)
            ->get();

        $this->applyDemandLevels($rooms);

        return RoomResource::collection($rooms);
    }

    /**
     * Daftar ruangan admin.
     */
    public function adminIndex(Request $request)
    {
        return RoomResource::collection(
            $this->indexQuery($request)
        );
    }

    /**
     * Detail ruangan.
     */

    public function show(Room $room): RoomResource
    {
        $room->load('facilities');

        $room->loadCount([
            'reservations as approved_reservations_count' => fn ($q) =>
                $q->where('status', 'approved'),

            'reservations as recent_reservations_count' => fn ($q) =>
                $q->where('status', 'approved')
                    ->whereDate(
                        'reservation_date',
                        '>=',
                        now()->subDays(29)->toDateString()
                    )
                    ->whereDate(
                        'reservation_date',
                        '<=',
                        now()->toDateString()
                    ),
        ]);

        return RoomResource::make($room);
    }

    /**
     * Membuat ruangan baru.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules());

        $facilityIds = $validated['facilities'] ?? [];

        unset(
            $validated['facilities'],
            $validated['images']
        );

        $uploadedImages = $request->file('images', []);

        if (!is_array($uploadedImages)) {
            $uploadedImages = [$uploadedImages];
        }

        $uploadedImages = array_values(
            array_filter($uploadedImages)
        );

        if (!empty($uploadedImages)) {
            $imagePaths = [];

            foreach ($uploadedImages as $uploadedImage) {
                $imagePaths[] = $uploadedImage->store(
                    'ruangan',
                    'public'
                );
            }

            $validated['images'] = $imagePaths;
            $validated['image'] = $imagePaths[0];
        } elseif ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store(
                'ruangan',
                'public'
            );

            $validated['image'] = $imagePath;
            $validated['images'] = [$imagePath];
        } else {
            $validated['images'] = [];
        }

        $room = Room::create($validated);

        $room->facilities()->sync($facilityIds);

        return RoomResource::make(
            $room->load('facilities')
        )
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Memperbarui ruangan.
     */
    public function update(
        Request $request,
        Room $room
    ): RoomResource {
        $validated = $request->validate(
            $this->rules($room)
        );

        $facilityIds = $request->input('facilities');

        unset(
            $validated['facilities'],
            $validated['images']
        );

        $uploadedImages = $request->file('images', []);

        if (!is_array($uploadedImages)) {
            $uploadedImages = [$uploadedImages];
        }

        $uploadedImages = array_values(
            array_filter($uploadedImages)
        );

        if (!empty($uploadedImages)) {
            $imagePaths = [];

            foreach ($uploadedImages as $uploadedImage) {
                $imagePaths[] = $uploadedImage->store(
                    'ruangan',
                    'public'
                );
            }

            $validated['images'] = $imagePaths;
            $validated['image'] = $imagePaths[0];
        } elseif ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store(
                'ruangan',
                'public'
            );

            $validated['image'] = $imagePath;
            $validated['images'] = [$imagePath];
        }

        $room->update($validated);

        if ($request->has('facilities')) {
            $room->facilities()->sync(
                $facilityIds ?? []
            );
        }

        return RoomResource::make(
            $room->load('facilities')
        );
    }

    /**
     * Menghapus ruangan.
     */
    public function destroy(Room $room): JsonResponse
    {
        if ($room->reservations()->exists()) {
            return response()->json([
                'message' =>
                    'Ruangan masih punya riwayat pengajuan.',
            ], 422);
        }

        $room->facilities()->detach();
        $room->delete();

        return response()->json([
            'data' => null,
        ]);
    }

    /**
     * Aturan validasi ruangan.
     *
     * @return array<string, mixed>
     */
    private function rules(?Room $room = null): array
    {
        $required = $room ? 'sometimes' : 'required';

        return [
            'room_code' => [
                $required,
                'string',
                'max:20',
                Rule::unique(
                    'rooms',
                    'room_code'
                )->ignore($room?->id),
            ],

            'room_name' => [
                $required,
                'string',
                'max:255',
            ],

            'building' => [
                $required,
                'string',
                'max:255',
            ],

            'floor' => [
                'nullable',
                'integer',
                'between:0,255',
            ],

            'capacity' => [
                $required,
                'integer',
                'between:1,1000',
            ],

            'description' => [
                'nullable',
                'string',
                'max:5000',
            ],

            // Dukungan gambar tunggal lama
            'image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            // Dukungan multiple images
            'images' => [
                'sometimes',
                'array',
                'max:10',
            ],

            'images.*' => [
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            'status' => [
                'sometimes',
                Rule::in(Room::STATUSES),
            ],

            'facilities' => [
                'sometimes',
                'array',
                'max:50',
            ],

            'facilities.*' => [
                'integer',
                'distinct',
                'exists:facilities,id',
            ],
        ];
    }
}
