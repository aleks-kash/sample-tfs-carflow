<?php

namespace App\Http\Requests\Manufacturer;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates query parameters for listing manufacturers.
 */
class IndexManufacturerRequest extends FormRequest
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
     * Returns validation rules for manufacturer listing query parameters:
     * - `text_search`: Optional manufacturer name search string.
     * - `i_per_page`: Optional pagination page size (1–100).
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'text_search' => ['sometimes', 'string', 'max:120'],
            'i_per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
