<?php

namespace App\Http\Requests\Dealer;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates payload for updating an existing dealer.
 */
class UpdateDealerRequest extends FormRequest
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
     * Returns validation rules for updating a dealer:
     * - `k_city`: Optional existing city primary key.
     * - `text_name`: Optional dealership name.
     * - `i_employees`: Optional non-negative employee count.
     * - `a_manufacturer_keys`: Optional list of existing manufacturer primary keys.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'k_city' => ['sometimes', 'required', 'integer', 'exists:cities,k_city'],
            'text_name' => ['sometimes', 'required', 'string', 'max:150'],
            'i_employees' => ['sometimes', 'required', 'integer', 'min:0', 'max:100000'],
            'a_manufacturer_keys' => ['sometimes', 'array'],
            'a_manufacturer_keys.*' => ['integer', 'exists:manufacturers,k_manufacturer'],
        ];
    }
}
