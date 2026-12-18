<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transforms a City model into a JSON API resource with Hungarian-prefixed keys.
 *
 * @mixin \App\Models\City
 */
class CityResource extends JsonResource
{
    /**
     * Converts the city resource into an array:
     * - `k_city`: Primary key.
     * - `k_country`: Foreign key referencing parent country.
     * - `text_name`: City name.
     * - `o_country`: Nested country resource when loaded.
     * - `i_dealers_count`: Optional count of dealers when loaded.
     * - `dtu_create`: ISO-8601 UTC creation timestamp.
     * - `dtu_update`: ISO-8601 UTC update timestamp.
     *
     * @param Request $o_request Current HTTP request.
     * @return array<string, mixed>
     */
    public function toArray(Request $o_request): array
    {
        return [
            'k_city' => $this->k_city,
            'k_country' => $this->k_country,
            'text_name' => $this->text_name,
            'o_country' => new CountryResource($this->whenLoaded('country')),
            'i_dealers_count' => $this->whenCounted('dealers'),
            'dtu_create' => $this->dtu_create?->toISOString(),
            'dtu_update' => $this->dtu_update?->toISOString(),
        ];
    }
}

