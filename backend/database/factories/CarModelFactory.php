<?php

namespace Database\Factories;

use App\Models\CarModel;
use App\Models\Manufacturer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory for generating CarModel model instances.
 *
 * @extends Factory<CarModel>
 */
class CarModelFactory extends Factory
{
    /**
     * Defines the default state for a CarModel model:
     * - `k_manufacturer`: Parent manufacturer factory or primary key.
     * - `text_name`: Unique model name.
     *
     * @return array{
     *     k_manufacturer: \Illuminate\Database\Eloquent\Factories\Factory<Manufacturer>,
     *     text_name: string
     * }
     */
    public function definition(): array
    {
        return [
            'k_manufacturer' => Manufacturer::factory(),
            'text_name' => $this->faker->unique()->word(),
        ];
    }
}

