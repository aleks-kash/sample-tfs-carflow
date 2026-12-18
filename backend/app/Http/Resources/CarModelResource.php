<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transforms a CarModel entity into a JSON API resource with Hungarian-prefixed keys.
 *
 * @mixin \App\Models\CarModel
 */
class CarModelResource extends JsonResource
{
    /**
     * Converts the car model resource into an array:
     * - `k_car_model`: Primary key.
     * - `k_manufacturer`: Foreign key referencing parent manufacturer.
     * - `text_name`: Model name.
     * - `o_manufacturer`: Nested manufacturer resource when loaded.
     * - `i_cars_count`: Optional count of cars when loaded.
     * - `dtu_create`: ISO-8601 UTC creation timestamp.
     * - `dtu_update`: ISO-8601 UTC update timestamp.
     *
     * @param Request $o_request Current HTTP request.
     * @return array<string, mixed>
     */
    public function toArray(Request $o_request): array
    {
        return [
            'k_car_model' => $this->k_car_model,
            'k_manufacturer' => $this->k_manufacturer,
            'text_name' => $this->text_name,
            'o_manufacturer' => new ManufacturerResource($this->whenLoaded('manufacturer')),
            'i_cars_count' => $this->whenCounted('cars'),
            'dtu_create' => $this->dtu_create?->toISOString(),
            'dtu_update' => $this->dtu_update?->toISOString(),
        ];
    }
}

