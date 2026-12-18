<?php

namespace Database\Factories;

use App\Models\City;
use App\Models\Country;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory for generating City model instances.
 *
 * @extends Factory<City>
 */
class CityFactory extends Factory
{
    /**
     * Defines the default state for a City model:
     * - `k_country`: Parent country factory or primary key.
     * - `text_name`: City name.
     *
     * @return array{
     *     k_country: \Illuminate\Database\Eloquent\Factories\Factory<Country>,
     *     text_name: string
     * }
     */
    public function definition(): array
    {
        return [
            'k_country' => Country::factory(),
            'text_name' => $this->faker->unique()->city(),
        ];
    }
}

