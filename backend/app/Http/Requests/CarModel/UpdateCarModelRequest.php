<?php

namespace App\Http\Requests\CarModel;

use App\Models\CarModel;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for updating an existing car model.
 */
class UpdateCarModelRequest extends FormRequest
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
     * Returns validation rules for updating a car model:
     * - `k_manufacturer`: Optional existing manufacturer primary key.
     * - `text_name`: Optional model name unique within its manufacturer.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        /** @var CarModel|null $o_car_model */
        $o_car_model = $this->route('car_model');
        $k_manufacturer = (int) ($this->input('k_manufacturer') ?? $o_car_model?->k_manufacturer);

        return [
            'k_manufacturer' => ['sometimes', 'required', 'integer', 'exists:manufacturers,k_manufacturer'],
            'text_name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('car_models', 'text_name')
                    ->where('k_manufacturer', $k_manufacturer)
                    ->ignore($o_car_model?->k_car_model, 'k_car_model'),
            ],
        ];
    }
}
