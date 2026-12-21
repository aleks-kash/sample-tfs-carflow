<?php

namespace App\Http\Requests\City;

use App\Models\City;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for updating an existing city.
 */
class UpdateCityRequest extends FormRequest
{
    /**
     * Authorizes the request.
     *
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Returns validation rules for updating a city:
     * - `k_country`: Optional existing country primary key.
     * - `text_name`: Optional city name unique within its country.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        /** @var City|null $o_city */
        $o_city = $this->route('city');
        $k_country = (int) ($this->input('k_country') ?? $o_city?->k_country);

        return [
            'k_country' => ['sometimes', 'required', 'integer', 'exists:countries,k_country'],
            'text_name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('cities', 'text_name')
                    ->where('k_country', $k_country)
                    ->ignore($o_city?->k_city, 'k_city'),
            ],
        ];
    }
}
