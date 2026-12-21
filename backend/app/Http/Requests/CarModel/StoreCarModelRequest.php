<?php

namespace App\Http\Requests\CarModel;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for creating a new car model.
 */
class StoreCarModelRequest extends FormRequest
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
     * Returns validation rules for creating a car model:
     * - `k_manufacturer`: Required existing manufacturer primary key.
     * - `text_name`: Required model name unique within the manufacturer.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $k_manufacturer = (int) $this->input('k_manufacturer');

        return [
            'k_manufacturer' => ['required', 'integer', 'exists:manufacturers,k_manufacturer'],
            'text_name' => [
                'required',
                'string',
                'max:120',
                Rule::unique('car_models', 'text_name')->where('k_manufacturer', $k_manufacturer),
            ],
        ];
    }
}
