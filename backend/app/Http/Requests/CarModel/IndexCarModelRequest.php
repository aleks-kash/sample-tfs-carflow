<?php

namespace App\Http\Requests\CarModel;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates query parameters for listing car models.
 */
class IndexCarModelRequest extends FormRequest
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
     * Returns validation rules for car model listing query parameters:
     * - `k_manufacturer`: Optional existing manufacturer primary key filter.
     * - `i_per_page`: Optional pagination page size (1–100).
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'k_manufacturer' => ['sometimes', 'integer', 'exists:manufacturers,k_manufacturer'],
            'i_per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
