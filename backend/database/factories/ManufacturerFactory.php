<?php

namespace Database\Factories;

use App\Models\Country;
use App\Models\Manufacturer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory for generating Manufacturer model instances.
 *
 * @extends Factory<Manufacturer>
 */
class ManufacturerFactory extends Factory
{
    /**
     * Defines the default state for a Manufacturer model:
     * - `k_country`: Country of origin factory or primary key.
     * - `text_name`: Unique manufacturer company name.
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
            'text_name' => $this->faker->unique()->company(),
        ];
    }
}
