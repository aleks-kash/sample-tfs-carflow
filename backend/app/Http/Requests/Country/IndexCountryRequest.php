<?php

namespace App\Http\Requests\Country;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates query parameters for listing countries.
 */
class IndexCountryRequest extends FormRequest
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
     * Returns validation rules for country listing query parameters:
     * - `i_per_page`: Optional pagination page size (1–100).
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'i_per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
