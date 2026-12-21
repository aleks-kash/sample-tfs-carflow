<?php

namespace App\Http\Requests\Dealer;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates query parameters for listing and filtering dealers.
 */
class IndexDealerRequest extends FormRequest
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
     * Returns validation rules for dealer listing query parameters:
     * - `a_manufacturer_keys`: Optional list of manufacturer primary keys.
     * - `a_country_keys`: Optional list of country primary keys.
     * - `a_city_keys`: Optional list of city primary keys.
     * - `i_employees_from` / `i_employees_to`: Optional employee count range.
     * - `text_search`: Optional dealer name search string.
     * - `s_sort`: Optional sort column (prefix `-` for descending).
     * - `i_per_page`: Optional pagination page size (1–100).
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'a_manufacturer_keys' => ['sometimes', 'array'],
            'a_manufacturer_keys.*' => ['integer', 'min:1'],
            'a_country_keys' => ['sometimes', 'array'],
            'a_country_keys.*' => ['integer', 'min:1'],
            'a_city_keys' => ['sometimes', 'array'],
            'a_city_keys.*' => ['integer', 'min:1'],
            'i_employees_from' => ['sometimes', 'integer', 'min:0'],
            'i_employees_to' => ['sometimes', 'integer', 'min:0', 'gte:i_employees_from'],
            'text_search' => ['sometimes', 'string', 'max:120'],
            's_sort' => ['sometimes', 'string', 'max:40'],
            'i_per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
