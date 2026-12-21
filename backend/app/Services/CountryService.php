<?php

namespace App\Services;

use App\Models\Country;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

/**
 * Business logic service for managing Country reference entities.
 */
class CountryService
{
    /**
     * Creates a new country record with normalized uppercase ISO code.
     *
     * @param array{text_name: string, s_code: string} $a_data Validated country payload.
     * @return Country
     */
    public function create(array $a_data): Country
    {
        $a_data['s_code'] = strtoupper($a_data['s_code']);

        /** @var Country $o_country */
        $o_country = Country::query()->create($a_data);
        MetaService::clearFiltersCache();

        return $o_country->loadCount(['cities', 'manufacturers']);
    }

    /**
     * Updates an existing country record.
     *
     * @param Country $o_country Country model instance to update.
     * @param array{text_name?: string, s_code?: string} $a_data Validated update payload.
     * @return Country
     */
    public function update(Country $o_country, array $a_data): Country
    {
        if (isset($a_data['s_code'])) {
            $a_data['s_code'] = strtoupper($a_data['s_code']);
        }

        $o_country->update($a_data);
        MetaService::clearFiltersCache();

        return $o_country->fresh()?->loadCount(['cities', 'manufacturers']) ?? $o_country;
    }

    /**
     * Deletes a country if no cities or manufacturers reference it.
     *
     * @param Country $o_country Country model instance to delete.
     * @return void
     *
     * @throws ValidationException When cities or manufacturers still reference this country.
     */
    public function delete(Country $o_country): void
    {
        if ($o_country->cities()->exists() || $o_country->manufacturers()->exists()) {
            throw ValidationException::withMessages([
                'k_country' => ['Cannot delete country that still has cities or manufacturers assigned.'],
            ]);
        }

        try {
            $o_country->delete();
            MetaService::clearFiltersCache();
        } catch (QueryException $e_query) {
            if (in_array((string) $e_query->getCode(), ['23503', '23000'], true)) {
                throw ValidationException::withMessages([
                    'k_country' => ['Cannot delete country that still has cities or manufacturers assigned.'],
                ]);
            }

            throw $e_query;
        }
    }
}
