<?php

namespace App\Http\Requests\Manufacturer;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates payload for creating a new manufacturer.
 */
class StoreManufacturerRequest extends FormRequest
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
     * Returns validation rules for creating a manufacturer:
     * - `k_country`: Required existing country primary key.
     * - `text_name`: Required unique manufacturer name.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'k_country' => ['required', 'integer', 'exists:countries,k_country'],
            'text_name' => ['required', 'string', 'max:120', 'unique:manufacturers,text_name'],
        ];
    }
}
