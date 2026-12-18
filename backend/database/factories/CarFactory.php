<?php

namespace Database\Factories;

use App\Enums\CarColor;
use App\Enums\CarFuel;
use App\Enums\CarSize;
use App\Models\Car;
use App\Models\CarModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory for generating Car model instances.
 *
 * @extends Factory<Car>
 */
class CarFactory extends Factory
{
    /**
     * Defines the default state for a Car model:
     * - `k_car_model`: CarModel factory or primary key.
     * - `k_dealer`: Nullable dealer primary key.
     * - `id_size`: Random `CarSize` enum numeric ID.
     * - `id_color`: Random `CarColor` enum numeric ID.
     * - `id_fuel`: Random `CarFuel` enum numeric ID.
     * - `i_year`: Random production year between 2015 and 2026.
     * - `m_price`: Formatted decimal price string.
     *
     * @return array{
     *     k_car_model: \Illuminate\Database\Eloquent\Factories\Factory<CarModel>,
     *     k_dealer: null,
     *     id_size: int,
     *     id_color: int,
     *     id_fuel: int,
     *     i_year: int,
     *     m_price: string
     * }
     */
    public function definition(): array
    {
        return [
            'k_car_model' => CarModel::factory(),
            'k_dealer' => null,
            'id_size' => CarSize::randomId(),
            'id_color' => CarColor::randomId(),
            'id_fuel' => CarFuel::randomId(),
            'i_year' => $this->faker->numberBetween(2015, 2026),
            'm_price' => number_format($this->faker->randomFloat(2, 12000, 95000), 2, '.', ''),
        ];
    }
}
