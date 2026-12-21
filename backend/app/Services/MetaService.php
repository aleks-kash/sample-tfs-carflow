<?php

namespace App\Services;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use App\Models\CarModel;
use App\Models\City;
use App\Models\Country;
use App\Models\Dealer;
use App\Models\Manufacturer;
use Illuminate\Support\Facades\Cache;

/**
 * Provides cached reference metadata and filter options for the API.
 */
class MetaService
{
    /**
     * Cache key for the aggregated filter options payload.
     */
    private const string CACHE_KEY_FILTERS = 'api.meta.filters';

    /**
     * Cache time-to-live in seconds (5 minutes).
     */
    private const int CACHE_TTL_SECONDS = 300;

    /**
     * Returns all available filter options, cached to avoid repeated reference queries.
     *
     * @return array<string, mixed>
     */
    public function getFilters(): array
    {
        /** @var array<string, mixed> $a_filters */
        $a_filters = Cache::remember(
            self::CACHE_KEY_FILTERS,
            self::CACHE_TTL_SECONDS,
            static function (): array {
                $a_sizes = array_values(array_map(
                    static fn (CarSize $eid_size): array => [
                        'id_size' => $eid_size->value,
                        'sid_size' => CarSize::constantSid($eid_size->name),
                    ],
                    CarSize::all()
                ));

                $a_fuels = array_values(array_map(
                    static fn (CarFuel $eid_fuel): array => [
                        'id_fuel' => $eid_fuel->value,
                        'sid_fuel' => CarFuel::constantSid($eid_fuel->name),
                    ],
                    CarFuel::all()
                ));

                $a_colors = array_values(array_map(
                    static fn (CarColor $eid_color): array => [
                        'id_color' => $eid_color->value,
                        'sid_color' => CarColor::constantSid($eid_color->name),
                    ],
                    CarColor::all()
                ));

                $a_countries = Country::query()
                    ->orderBy('text_name')
                    ->get(['k_country', 'text_name', 's_code']);

                $a_cities = City::query()
                    ->orderBy('text_name')
                    ->get(['k_city', 'k_country', 'text_name']);

                $a_manufacturers = Manufacturer::query()
                    ->orderBy('text_name')
                    ->get(['k_manufacturer', 'k_country', 'text_name']);

                $a_car_models = CarModel::query()
                    ->orderBy('text_name')
                    ->get(['k_car_model', 'k_manufacturer', 'text_name']);

                $a_dealers = Dealer::query()
                    ->with('manufacturers:k_manufacturer')
                    ->orderBy('text_name')
                    ->get(['k_dealer', 'k_city', 'text_name'])
                    ->map(static function (Dealer $o_dealer): array {
                        return [
                            'k_dealer' => $o_dealer->k_dealer,
                            'k_city' => $o_dealer->k_city,
                            'text_name' => $o_dealer->text_name,
                            'a_manufacturer_keys' => $o_dealer->manufacturers->pluck('k_manufacturer')->values(),
                        ];
                    });

                return [
                    'a_sizes' => $a_sizes,
                    'a_fuels' => $a_fuels,
                    'a_colors' => $a_colors,
                    'a_countries' => $a_countries,
                    'a_cities' => $a_cities,
                    'a_manufacturers' => $a_manufacturers,
                    'a_car_models' => $a_car_models,
                    'a_dealers' => $a_dealers,
                ];
            }
        );

        return $a_filters;
    }

    /**
     * Invalidates the cached filter options payload after reference mutations.
     *
     * @return void
     */
    public static function clearFiltersCache(): void
    {
        Cache::forget(self::CACHE_KEY_FILTERS);
    }
}

