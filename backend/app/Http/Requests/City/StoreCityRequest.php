<?php

namespace App\Http\Requests\City;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for creating a new city.
 */
class StoreCityRequest extends FormRequest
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
     * Returns validation rules for creating a city:
     * - `k_country`: Required existing country primary key.
     * - `text_name`: Required city name unique within the specified country.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $k_country = (int) $this->input('k_country');

        return [
            'k_country' => ['required', 'integer', 'exists:countries,k_country'],
            'text_name' => [
                'required',
                'string',
                'max:120',
                Rule::unique('cities', 'text_name')->where('k_country', $k_country),
            ],
        ];
    }
}
