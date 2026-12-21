<?php

namespace App\Services;

use App\Models\Dealer;
use Illuminate\Support\Facades\DB;

/**
 * Business logic service for managing Dealer entities and their manufacturer links.
 */
class DealerService
{
    /**
     * Creates a new dealer and optionally attaches authorized manufacturers atomically.
     *
     * @param array{
     *     k_city: int,
     *     text_name: string,
     *     i_employees: int,
     *     a_manufacturer_keys?: list<int>
     * } $a_data Validated dealer payload.
     * @return Dealer
     */
    public function create(array $a_data): Dealer
    {
        $a_manufacturer_keys = $a_data['a_manufacturer_keys'] ?? [];
        unset($a_data['a_manufacturer_keys']);

        /** @var Dealer $o_dealer */
        $o_dealer = DB::transaction(static function () use ($a_data, $a_manufacturer_keys): Dealer {
            /** @var Dealer $o_created */
            $o_created = Dealer::query()->create($a_data);

            if (!empty($a_manufacturer_keys)) {
                $o_created->manufacturers()->sync($a_manufacturer_keys);
            }

            return $o_created;
        });

        MetaService::clearFiltersCache();

        return $o_dealer->load(['city.country', 'manufacturers.country'])->loadCount('cars');
    }

    /**
     * Updates an existing dealer and optionally syncs its authorized manufacturers atomically.
     *
     * @param Dealer $o_dealer Dealer model instance to update.
     * @param array{
     *     k_city?: int,
     *     text_name?: string,
     *     i_employees?: int,
     *     a_manufacturer_keys?: list<int>
     * } $a_data Validated update payload.
     * @return Dealer
     */
    public function update(Dealer $o_dealer, array $a_data): Dealer
    {
        $has_mfr_keys = array_key_exists('a_manufacturer_keys', $a_data);
        $a_manufacturer_keys = $a_data['a_manufacturer_keys'] ?? [];
        unset($a_data['a_manufacturer_keys']);

        DB::transaction(static function () use ($o_dealer, $a_data, $has_mfr_keys, $a_manufacturer_keys): void {
            $o_dealer->update($a_data);

            if ($has_mfr_keys) {
                $o_dealer->manufacturers()->sync($a_manufacturer_keys);
            }
        });

        MetaService::clearFiltersCache();

        return $o_dealer->fresh(['city.country', 'manufacturers.country'])?->loadCount('cars') ?? $o_dealer;
    }

    /**
     * Deletes a dealer record (associated cars have `k_dealer` set to NULL via FK constraint).
     *
     * @param Dealer $o_dealer Dealer model instance to delete.
     * @return void
     */
    public function delete(Dealer $o_dealer): void
    {
        $o_dealer->delete();
        MetaService::clearFiltersCache();
    }
}
