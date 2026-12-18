<?php

namespace Database\Seeders;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use App\Models\Car;
use App\Models\CarModel;
use App\Models\City;
use App\Models\Country;
use App\Models\Dealer;
use App\Models\Manufacturer;
use Illuminate\Database\Seeder;

/**
 * Seeds the database with countries, cities, manufacturers, car models, dealers, and cars.
 */
class DatabaseSeeder extends Seeder
{
    /**
     * Executes database seeding with deterministic normalized reference data.
     *
     * @return void
     */
    public function run(): void
    {
        /**
         * Reference list of countries to seed.
         *
         * @var list<array{text_name: string, s_code: string}> $a_countries_data
         */
        $a_countries_data = [
            ['text_name' => 'Japan', 's_code' => 'JP'],
            ['text_name' => 'Germany', 's_code' => 'DE'],
            ['text_name' => 'United States', 's_code' => 'US'],
            ['text_name' => 'South Korea', 's_code' => 'KR'],
            ['text_name' => 'United Kingdom', 's_code' => 'UK'],
            ['text_name' => 'Poland', 's_code' => 'PL'],
            ['text_name' => 'Canada', 's_code' => 'CA'],
            ['text_name' => 'Ukraine', 's_code' => 'UA'],
        ];

        /** @var array<string, Country> $a_countries */
        $a_countries = [];
        foreach ($a_countries_data as $a_item) {
            $a_countries[$a_item['text_name']] = Country::query()->firstOrCreate(
                ['text_name' => $a_item['text_name']],
                ['s_code' => $a_item['s_code']]
            );
        }

        /**
         * Reference list of manufacturers to seed.
         *
         * @var list<array{text_name: string, text_country: string}> $a_manufacturers_data
         */
        $a_manufacturers_data = [
            ['text_name' => 'Toyota', 'text_country' => 'Japan'],
            ['text_name' => 'BMW', 'text_country' => 'Germany'],
            ['text_name' => 'Ford', 'text_country' => 'United States'],
            ['text_name' => 'Volkswagen', 'text_country' => 'Germany'],
            ['text_name' => 'Hyundai', 'text_country' => 'South Korea'],
        ];

        $a_manufacturers = [];
        foreach ($a_manufacturers_data as $a_item) {
            $a_manufacturers[] = Manufacturer::query()->firstOrCreate(
                ['text_name' => $a_item['text_name']],
                ['k_country' => $a_countries[$a_item['text_country']]->k_country]
            );
        }

        /**
         * Model catalogs indexed by manufacturer name.
         *
         * @var array<string, list<string>> $a_models_by_mfr
         */
        $a_models_by_mfr = [
            'Toyota' => ['Corolla', 'Camry', 'RAVFour', 'Yaris', 'Hilux'],
            'BMW' => ['SeriesThree', 'SeriesFive', 'XFive', 'iFour', 'XThree'],
            'Ford' => ['Focus', 'Mustang', 'Explorer', 'Ranger', 'Kuga'],
            'Volkswagen' => ['Golf', 'Passat', 'Tiguan', 'IDFour', 'Polo'],
            'Hyundai' => ['Elantra', 'Tucson', 'IoniqFive', 'SantaFe', 'Kona'],
        ];

        /** @var array<int, list<CarModel>> $a_car_models_by_mfr_key */
        $a_car_models_by_mfr_key = [];
        foreach ($a_manufacturers as $o_mfr) {
            $a_car_models_by_mfr_key[$o_mfr->k_manufacturer] = [];
            foreach ($a_models_by_mfr[$o_mfr->text_name] ?? ['Model'] as $text_model_name) {
                $a_car_models_by_mfr_key[$o_mfr->k_manufacturer][] = CarModel::query()->firstOrCreate([
                    'k_manufacturer' => $o_mfr->k_manufacturer,
                    'text_name' => $text_model_name,
                ]);
            }
        }

        /**
         * Reference list of dealerships to seed.
         *
         * @var list<array{text_name: string, text_city: string, text_country: string, i_employees: int}> $a_dealers_data
         */
        $a_dealers_data = [
            ['text_name' => 'Tokyo Central Auto', 'text_city' => 'Tokyo', 'text_country' => 'Japan', 'i_employees' => 45],
            ['text_name' => 'Munich Drive Hub', 'text_city' => 'Munich', 'text_country' => 'Germany', 'i_employees' => 60],
            ['text_name' => 'Berlin Fleet Center', 'text_city' => 'Berlin', 'text_country' => 'Germany', 'i_employees' => 38],
            ['text_name' => 'Detroit Motor Plaza', 'text_city' => 'Detroit', 'text_country' => 'United States', 'i_employees' => 80],
            ['text_name' => 'Austin Mobility', 'text_city' => 'Austin', 'text_country' => 'United States', 'i_employees' => 25],
            ['text_name' => 'Seoul Grand Motors', 'text_city' => 'Seoul', 'text_country' => 'South Korea', 'i_employees' => 52],
            ['text_name' => 'London West Auto', 'text_city' => 'London', 'text_country' => 'United Kingdom', 'i_employees' => 41],
            ['text_name' => 'Warsaw EuroCars', 'text_city' => 'Warsaw', 'text_country' => 'Poland', 'i_employees' => 29],
            ['text_name' => 'Toronto North Dealers', 'text_city' => 'Toronto', 'text_country' => 'Canada', 'i_employees' => 33],
            ['text_name' => 'Kyiv Prime Auto', 'text_city' => 'Kyiv', 'text_country' => 'Ukraine', 'i_employees' => 22],
        ];

        $a_dealers = [];
        foreach ($a_dealers_data as $i_index => $a_dealer_item) {
            $o_city = City::query()->firstOrCreate([
                'k_country' => $a_countries[$a_dealer_item['text_country']]->k_country,
                'text_name' => $a_dealer_item['text_city'],
            ]);

            $o_dealer = Dealer::query()->firstOrCreate(
                ['text_name' => $a_dealer_item['text_name']],
                [
                    'k_city' => $o_city->k_city,
                    'i_employees' => $a_dealer_item['i_employees'],
                ]
            );

            $i_total_mfrs = count($a_manufacturers);
            $a_linked_keys = [
                $a_manufacturers[$i_index % $i_total_mfrs]->k_manufacturer,
                $a_manufacturers[($i_index + 1) % $i_total_mfrs]->k_manufacturer,
                $a_manufacturers[($i_index + 2) % $i_total_mfrs]->k_manufacturer,
            ];
            $o_dealer->manufacturers()->syncWithoutDetaching($a_linked_keys);
            $a_dealers[] = $o_dealer;
        }

        if (Car::query()->count() > 0) {
            return;
        }

        $a_colors = CarColor::values();
        $a_sizes = CarSize::values();
        $a_fuels = CarFuel::values();

        for ($i_car_index = 0; $i_car_index < 80; $i_car_index++) {
            $o_dealer = $a_dealers[$i_car_index % count($a_dealers)];
            $a_dealer_mfrs = $o_dealer->manufacturers()->get();
            $o_mfr = $a_dealer_mfrs[$i_car_index % $a_dealer_mfrs->count()];
            $a_models = $a_car_models_by_mfr_key[$o_mfr->k_manufacturer];
            $o_car_model = $a_models[$i_car_index % count($a_models)];

            Car::query()->create([
                'k_car_model' => $o_car_model->k_car_model,
                'k_dealer' => $i_car_index % 10 === 0 ? null : $o_dealer->k_dealer,
                'id_size' => $a_sizes[$i_car_index % count($a_sizes)],
                'id_color' => $a_colors[$i_car_index % count($a_colors)],
                'id_fuel' => $a_fuels[$i_car_index % count($a_fuels)],
                'i_year' => 2018 + ($i_car_index % 8),
                'm_price' => number_format(18000 + ($i_car_index * 750.5), 2, '.', ''),
            ]);
        }
    }
}
