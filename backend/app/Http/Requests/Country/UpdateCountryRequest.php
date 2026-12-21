<?php

namespace App\Http\Requests\Country;

use App\Models\Country;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for updating an existing country.
 */
class UpdateCountryRequest extends FormRequest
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
     * Returns validation rules for updating a country:
     * - `text_name`: Optional unique country name (ignoring current record).
     * - `s_code`: Optional unique ISO country code (ignoring current record).
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        /** @var Country|null $o_country */
        $o_country = $this->route('country');
        $k_country = $o_country?->k_country;

        return [
            'text_name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('countries', 'text_name')->ignore($k_country, 'k_country'),
            ],
            's_code' => [
                'sometimes',
                'required',
                'string',
                'max:8',
                Rule::unique('countries', 's_code')->ignore($k_country, 'k_country'),
            ],
        ];
    }
}
