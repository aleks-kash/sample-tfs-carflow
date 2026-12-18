<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transforms a Dealer model into a JSON API resource with Hungarian-prefixed keys.
 *
 * @mixin \App\Models\Dealer
 */
class DealerResource extends JsonResource
{
    /**
     * Converts the dealer resource into an array:
     * - `k_dealer`: Primary key.
     * - `k_city`: Foreign key referencing city.
     * - `text_name`: Dealership name.
     * - `i_employees`: Employee count.
     * - `o_city`: Nested city resource (with nested `o_country`) when loaded.
     * - `i_cars_count`: Optional count of cars when loaded.
     * - `a_manufacturers`: Optional collection of authorized manufacturers when loaded.
     * - `dtu_create`: ISO-8601 UTC creation timestamp.
     * - `dtu_update`: ISO-8601 UTC update timestamp.
     *
     * @param Request $o_request Current HTTP request.
     * @return array<string, mixed>
     */
    public function toArray(Request $o_request): array
    {
        return [
            'k_dealer' => $this->k_dealer,
            'k_city' => $this->k_city,
            'text_name' => $this->text_name,
            'i_employees' => $this->i_employees,
            'o_city' => new CityResource($this->whenLoaded('city')),
            'i_cars_count' => $this->whenCounted('cars'),
            'a_manufacturers' => ManufacturerResource::collection($this->whenLoaded('manufacturers')),
            'dtu_create' => $this->dtu_create?->toISOString(),
            'dtu_update' => $this->dtu_update?->toISOString(),
        ];
    }
}
