<?php

namespace App\Http\Requests\Dealer;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates payload for creating a new dealer.
 */
class StoreDealerRequest extends FormRequest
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
     * Returns validation rules for creating a dealer:
     * - `k_city`: Required existing city primary key.
     * - `text_name`: Required dealership name.
     * - `i_employees`: Required non-negative employee count.
     * - `a_manufacturer_keys`: Optional list of existing manufacturer primary keys.
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'k_city' => ['required', 'integer', 'exists:cities,k_city'],
            'text_name' => ['required', 'string', 'max:150'],
            'i_employees' => ['required', 'integer', 'min:0', 'max:100000'],
            'a_manufacturer_keys' => ['sometimes', 'array'],
            'a_manufacturer_keys.*' => ['integer', 'exists:manufacturers,k_manufacturer'],
        ];
    }
}
