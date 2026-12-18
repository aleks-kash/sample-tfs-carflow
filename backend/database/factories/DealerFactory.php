<?php

namespace Database\Factories;

use App\Models\City;
use App\Models\Dealer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory for generating Dealer model instances.
 *
 * @extends Factory<Dealer>
 */
class DealerFactory extends Factory
{
    /**
     * Defines the default state for a Dealer model:
     * - `k_city`: City factory or primary key.
     * - `text_name`: Dealership name.
     * - `i_employees`: Random employee count between 5 and 120.
     *
     * @return array{
     *     k_city: \Illuminate\Database\Eloquent\Factories\Factory<City>,
     *     text_name: string,
     *     i_employees: int
     * }
     */
    public function definition(): array
    {
        return [
            'k_city' => City::factory(),
            'text_name' => $this->faker->company().' Motors',
            'i_employees' => $this->faker->numberBetween(5, 120),
        ];
    }
}
