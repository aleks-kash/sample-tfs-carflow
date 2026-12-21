<?php

namespace App\Services;

use App\Models\Manufacturer;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

/**
 * Business logic service for managing Manufacturer entities.
 */
class ManufacturerService
{
    /**
     * Creates a new manufacturer record.
     *
     * @param array{k_country: int, text_name: string} $a_data Validated manufacturer payload.
     * @return Manufacturer
     */
    public function create(array $a_data): Manufacturer
    {
        /** @var Manufacturer $o_manufacturer */
        $o_manufacturer = Manufacturer::query()->create($a_data);
        MetaService::clearFiltersCache();

        return $o_manufacturer->load('country')->loadCount(['cars', 'dealers', 'carModels']);
    }

    /**
     * Updates an existing manufacturer record.
     *
     * @param Manufacturer $o_manufacturer Manufacturer model instance to update.
     * @param array{k_country?: int, text_name?: string} $a_data Validated update payload.
     * @return Manufacturer
     */
    public function update(Manufacturer $o_manufacturer, array $a_data): Manufacturer
    {
        $o_manufacturer->update($a_data);
        MetaService::clearFiltersCache();

        return $o_manufacturer->fresh(['country'])?->loadCount(['cars', 'dealers', 'carModels']) ?? $o_manufacturer;
    }

    /**
     * Deletes a manufacturer if no car models or cars reference it.
     *
     * @param Manufacturer $o_manufacturer Manufacturer model instance to delete.
     * @return void
     *
     * @throws ValidationException When the manufacturer still has car models or cars assigned.
     */
    public function delete(Manufacturer $o_manufacturer): void
    {
        if ($o_manufacturer->carModels()->exists() || $o_manufacturer->cars()->exists()) {
            throw ValidationException::withMessages([
                'k_manufacturer' => ['Cannot delete manufacturer that still has car models or cars assigned.'],
            ]);
        }

        try {
            $o_manufacturer->delete();
            MetaService::clearFiltersCache();
        } catch (QueryException $e_query) {
            if (in_array((string) $e_query->getCode(), ['23503', '23000'], true)) {
                throw ValidationException::withMessages([
                    'k_manufacturer' => ['Cannot delete manufacturer that still has car models or cars assigned.'],
                ]);
            }

            throw $e_query;
        }
    }
}
