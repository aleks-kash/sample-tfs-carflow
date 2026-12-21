<?php

namespace App\Http\Requests\Country;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates payload for creating a new country.
 */
class StoreCountryRequest extends FormRequest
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
     * Returns validation rules for creating a country:
     * - `text_name`: Required unique country name.
     * - `s_code`: Required unique ISO country code (max 8 chars).
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'text_name' => ['required', 'string', 'max:120', 'unique:countries,text_name'],
            's_code' => ['required', 'string', 'max:8', 'unique:countries,s_code'],
        ];
    }
}
