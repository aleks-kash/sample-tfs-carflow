<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transforms a Manufacturer model into a JSON API resource with Hungarian-prefixed keys.
 *
 * @mixin \App\Models\Manufacturer
 */
class ManufacturerResource extends JsonResource
{
    /**
     * Converts the manufacturer resource into an array:
     * - `k_manufacturer`: Primary key.
     * - `k_country`: Foreign key referencing country of origin.
     * - `text_name`: Manufacturer name.
     * - `o_country`: Nested country resource when loaded.
     * - `i_cars_count`: Optional count of cars when loaded.
     * - `i_dealers_count`: Optional count of dealers when loaded.
     * - `i_car_models_count`: Optional count of car models when loaded.
     * - `dtu_create`: ISO-8601 UTC creation timestamp.
     * - `dtu_update`: ISO-8601 UTC update timestamp.
     *
     * @param Request $o_request Current HTTP request.
     * @return array<string, mixed>
     */
    public function toArray(Request $o_request): array
    {
        return [
            'k_manufacturer' => $this->k_manufacturer,
            'k_country' => $this->k_country,
            'text_name' => $this->text_name,
            'o_country' => new CountryResource($this->whenLoaded('country')),
            'i_cars_count' => $this->whenCounted('cars'),
            'i_dealers_count' => $this->whenCounted('dealers'),
            'i_car_models_count' => $this->whenCounted('carModels'),
            'dtu_create' => $this->dtu_create?->toISOString(),
            'dtu_update' => $this->dtu_update?->toISOString(),
        ];
    }
}
