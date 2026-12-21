<?php

namespace App\Http\Requests\Car;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for creating a new car.
 */
class StoreCarRequest extends FormRequest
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
     * Returns validation rules for creating a car:
     * - `k_car_model`: Required existing car model primary key.
     * - `k_dealer`: Optional existing dealer primary key.
     * - `id_size`: Required `CarSize` numeric ID.
     * - `id_color`: Required `CarColor` numeric ID.
     * - `id_fuel`: Required `CarFuel` numeric ID.
     * - `i_year`: Required production year (1900–2100).
     * - `m_price`: Required non-negative decimal price.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'k_car_model' => ['required', 'integer', 'exists:car_models,k_car_model'],
            'k_dealer' => ['nullable', 'integer', 'exists:dealers,k_dealer'],
            'id_size' => ['required', 'integer', Rule::in(CarSize::values())],
            'id_color' => ['required', 'integer', Rule::in(CarColor::values())],
            'id_fuel' => ['required', 'integer', Rule::in(CarFuel::values())],
            'i_year' => ['required', 'integer', 'min:1900', 'max:2100'],
            'm_price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
        ];
    }
}
