<?php

namespace App\Http\Requests\City;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates query parameters for listing cities.
 */
class IndexCityRequest extends FormRequest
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
     * Returns validation rules for city listing query parameters:
     * - `k_country`: Optional existing country primary key filter.
     * - `i_per_page`: Optional pagination page size (1–100).
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'k_country' => ['sometimes', 'integer', 'exists:countries,k_country'],
            'i_per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
