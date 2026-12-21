<?php

namespace App\Http\Requests\Car;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates query parameters for listing and filtering cars.
 */
class IndexCarRequest extends FormRequest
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
     * Returns validation rules for car listing query parameters:
     * - `a_manufacturer_keys`: Optional list of manufacturer primary keys.
     * - `a_car_model_keys`: Optional list of car model primary keys.
     * - `a_dealer_keys`: Optional list of dealer primary keys.
     * - `a_size_ids`: Optional list of `CarSize` numeric IDs.
     * - `a_color_ids`: Optional list of `CarColor` numeric IDs.
     * - `a_fuel_ids`: Optional list of `CarFuel` numeric IDs.
     * - `i_year_from` / `i_year_to`: Optional production year range.
     * - `m_price_from` / `m_price_to`: Optional price range.
     * - `text_search`: Optional model search string.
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
            'a_car_model_keys' => ['sometimes', 'array'],
            'a_car_model_keys.*' => ['integer', 'min:1'],
            'a_dealer_keys' => ['sometimes', 'array'],
            'a_dealer_keys.*' => ['integer', 'min:1'],
            'a_size_ids' => ['sometimes', 'array'],
            'a_size_ids.*' => ['integer', Rule::in(CarSize::values())],
            'a_color_ids' => ['sometimes', 'array'],
            'a_color_ids.*' => ['integer', Rule::in(CarColor::values())],
            'a_fuel_ids' => ['sometimes', 'array'],
            'a_fuel_ids.*' => ['integer', Rule::in(CarFuel::values())],
            'i_year_from' => ['sometimes', 'integer', 'min:1900', 'max:2100'],
            'i_year_to' => ['sometimes', 'integer', 'min:1900', 'max:2100', 'gte:i_year_from'],
            'm_price_from' => ['sometimes', 'numeric', 'min:0'],
            'm_price_to' => ['sometimes', 'numeric', 'min:0', 'gte:m_price_from'],
            'text_search' => ['sometimes', 'string', 'max:120'],
            's_sort' => ['sometimes', 'string', 'max:40'],
            'i_per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
