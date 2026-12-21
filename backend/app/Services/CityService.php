<?php

namespace App\Services;

use App\Models\City;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

/**
 * Business logic service for managing City reference entities.
 */
class CityService
{
    /**
     * Creates a new city record within a country.
     *
     * @param array{k_country: int, text_name: string} $a_data Validated city payload.
     * @return City
     */
    public function create(array $a_data): City
    {
        /** @var City $o_city */
        $o_city = City::query()->create($a_data);
        MetaService::clearFiltersCache();

        return $o_city->load('country')->loadCount('dealers');
    }

    /**
     * Updates an existing city record.
     *
     * @param City $o_city City model instance to update.
     * @param array{k_country?: int, text_name?: string} $a_data Validated update payload.
     * @return City
     */
    public function update(City $o_city, array $a_data): City
    {
        $o_city->update($a_data);
        MetaService::clearFiltersCache();

        return $o_city->fresh(['country'])?->loadCount('dealers') ?? $o_city;
    }

    /**
     * Deletes a city if no dealers reference it.
     *
     * @param City $o_city City model instance to delete.
     * @return void
     *
     * @throws ValidationException When dealers still reference this city.
     */
    public function delete(City $o_city): void
    {
        if ($o_city->dealers()->exists()) {
            throw ValidationException::withMessages([
                'k_city' => ['Cannot delete city that still has dealers assigned.'],
            ]);
        }

        try {
            $o_city->delete();
            MetaService::clearFiltersCache();
        } catch (QueryException $e_query) {
            if (in_array((string) $e_query->getCode(), ['23503', '23000'], true)) {
                throw ValidationException::withMessages([
                    'k_city' => ['Cannot delete city that still has dealers assigned.'],
                ]);
            }

            throw $e_query;
        }
    }
}
