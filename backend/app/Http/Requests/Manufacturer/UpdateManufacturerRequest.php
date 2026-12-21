<?php

namespace App\Http\Requests\Manufacturer;

use App\Models\Manufacturer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates payload for updating an existing manufacturer.
 */
class UpdateManufacturerRequest extends FormRequest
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
     * Returns validation rules for updating a manufacturer:
     * - `k_country`: Optional existing country primary key.
     * - `text_name`: Optional unique manufacturer name (ignoring current record).
     *
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        /** @var Manufacturer|null $o_manufacturer */
        $o_manufacturer = $this->route('manufacturer');
        $k_manufacturer = $o_manufacturer?->k_manufacturer;

        return [
            'k_country' => ['sometimes', 'required', 'integer', 'exists:countries,k_country'],
            'text_name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('manufacturers', 'text_name')->ignore($k_manufacturer, 'k_manufacturer'),
            ],
        ];
    }
}
