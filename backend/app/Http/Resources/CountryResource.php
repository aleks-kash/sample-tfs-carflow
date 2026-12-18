<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transforms a Country model into a JSON API resource with Hungarian-prefixed keys.
 *
 * @mixin \App\Models\Country
 */
class CountryResource extends JsonResource
{
    /**
     * Converts the country resource into an array:
     * - `k_country`: Primary key.
     * - `text_name`: Country name.
     * - `s_code`: Uppercase ISO country code.
     * - `i_cities_count`: Optional count of cities when loaded.
     * - `i_manufacturers_count`: Optional count of manufacturers when loaded.
     * - `dtu_create`: ISO-8601 UTC creation timestamp.
     * - `dtu_update`: ISO-8601 UTC update timestamp.
     *
     * @param Request $o_request Current HTTP request.
     * @return array<string, mixed>
     */
    public function toArray(Request $o_request): array
    {
        return [
            'k_country' => $this->k_country,
            'text_name' => $this->text_name,
            's_code' => $this->s_code,
            'i_cities_count' => $this->whenCounted('cities'),
            'i_manufacturers_count' => $this->whenCounted('manufacturers'),
            'dtu_create' => $this->dtu_create?->toISOString(),
            'dtu_update' => $this->dtu_update?->toISOString(),
        ];
    }
}

