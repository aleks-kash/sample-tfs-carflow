<?php

namespace App\Http\Requests\Car;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for updating an existing car.
 */
class UpdateCarRequest extends FormRequest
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
     * Returns validation rules for updating a car:
     * - `k_car_model`: Optional existing car model primary key.
     * - `k_dealer`: Optional nullable existing dealer primary key.
     * - `id_size`: Optional `CarSize` numeric ID.
     * - `id_color`: Optional `CarColor` numeric ID.
     * - `id_fuel`: Optional `CarFuel` numeric ID.
     * - `i_year`: Optional production year (1900–2100).
     * - `m_price`: Optional non-negative decimal price.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'k_car_model' => ['sometimes', 'required', 'integer', 'exists:car_models,k_car_model'],
            'k_dealer' => ['sometimes', 'nullable', 'integer', 'exists:dealers,k_dealer'],
            'id_size' => ['sometimes', 'required', 'integer', Rule::in(CarSize::values())],
            'id_color' => ['sometimes', 'required', 'integer', Rule::in(CarColor::values())],
            'id_fuel' => ['sometimes', 'required', 'integer', Rule::in(CarFuel::values())],
            'i_year' => ['sometimes', 'required', 'integer', 'min:1900', 'max:2100'],
            'm_price' => ['sometimes', 'required', 'numeric', 'min:0', 'max:9999999999.99'],
        ];
    }
}
