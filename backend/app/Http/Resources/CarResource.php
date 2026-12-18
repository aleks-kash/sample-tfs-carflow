<?php

namespace App\Http\Resources;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transforms a Car model into a JSON API resource with Hungarian-prefixed keys.
 *
 * @mixin \App\Models\Car
 */
class CarResource extends JsonResource
{
    /**
     * Converts the car resource into an array:
     * - `k_car`: Primary key.
     * - `k_car_model`: Foreign key referencing car model.
     * - `k_dealer`: Nullable foreign key referencing dealer.
     * - `id_size` / `sid_size`: Body size numeric enum ID and uppercase SID code.
     * - `id_color` / `sid_color`: Exterior color numeric enum ID and uppercase SID code.
     * - `id_fuel` / `sid_fuel`: Fuel propulsion numeric enum ID and uppercase SID code.
     * - `i_year`: Production year.
     * - `m_price`: Decimal price string.
     * - `o_car_model`: Nested car model resource (with nested `o_manufacturer`) when loaded.
     * - `o_dealer`: Nested dealer resource (with nested `o_city`) when loaded.
     * - `dtu_create`: ISO-8601 UTC creation timestamp.
     * - `dtu_update`: ISO-8601 UTC update timestamp.
     *
     * @param Request $o_request Current HTTP request.
     * @return array<string, mixed>
     */
    public function toArray(Request $o_request): array
    {
        $eid_size = $this->id_size instanceof CarSize ? $this->id_size : CarSize::idSid((int) $this->id_size);
        $eid_color = $this->id_color instanceof CarColor ? $this->id_color : CarColor::idSid((int) $this->id_color);
        $eid_fuel = $this->id_fuel instanceof CarFuel ? $this->id_fuel : CarFuel::idSid((int) $this->id_fuel);

        return [
            'k_car' => $this->k_car,
            'k_car_model' => $this->k_car_model,
            'k_dealer' => $this->k_dealer,
            'id_size' => $eid_size->value,
            'sid_size' => CarSize::constantSid($eid_size->name),
            'id_color' => $eid_color->value,
            'sid_color' => CarColor::constantSid($eid_color->name),
            'id_fuel' => $eid_fuel->value,
            'sid_fuel' => CarFuel::constantSid($eid_fuel->name),
            'i_year' => $this->i_year,
            'm_price' => $this->m_price,
            'o_car_model' => new CarModelResource($this->whenLoaded('carModel')),
            'o_dealer' => new DealerResource($this->whenLoaded('dealer')),
            'dtu_create' => $this->dtu_create?->toISOString(),
            'dtu_update' => $this->dtu_update?->toISOString(),
        ];
    }
}
