<?php

namespace App\Http\Controllers\Api;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use App\Http\Controllers\Controller;
use App\Models\CarModel;
use App\Models\City;
use App\Models\Country;
use App\Models\Dealer;
use App\Models\Manufacturer;
use Illuminate\Http\JsonResponse;

/**
 * Provides reference metadata and normalized filter options for the frontend UI.
 */
class MetaController extends Controller
{
    /**
     * Returns all available filter options:
     * - `a_sizes`: List of `{id_size, sid_size}` from `CarSize`.
     * - `a_fuels`: List of `{id_fuel, sid_fuel}` from `CarFuel`.
     * - `a_colors`: List of `{id_color, sid_color}` from `CarColor`.
     * - `a_countries`: List of `{k_country, text_name, s_code}`.
     * - `a_cities`: List of `{k_city, k_country, text_name}`.
     * - `a_manufacturers`: List of `{k_manufacturer, k_country, text_name}`.
     * - `a_car_models`: List of `{k_car_model, k_manufacturer, text_name}`.
     * - `a_dealers`: List of `{k_dealer, k_city, text_name, a_manufacturer_keys}`.
     *
     * @return JsonResponse
     */
    public function filters(): JsonResponse
    {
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

        return response()->json([
            'a_sizes' => $a_sizes,
            'a_fuels' => $a_fuels,
            'a_colors' => $a_colors,
            'a_countries' => $a_countries,
            'a_cities' => $a_cities,
            'a_manufacturers' => $a_manufacturers,
            'a_car_models' => $a_car_models,
            'a_dealers' => $a_dealers,
        ]);
    }
}
