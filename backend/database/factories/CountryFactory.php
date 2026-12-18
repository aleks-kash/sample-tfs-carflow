<?php

namespace Database\Factories;

use App\Models\Country;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory for generating Country model instances.
 *
 * @extends Factory<Country>
 */
class CountryFactory extends Factory
{
    /**
     * Defines the default state for a Country model:
     * - `text_name`: Unique country name.
     * - `s_code`: Unique uppercase ISO country code.
     *
     * @return array{text_name: string, s_code: string}
     */
    public function definition(): array
    {
        return [
            'text_name' => $this->faker->unique()->country(),
            's_code' => strtoupper($this->faker->unique()->lexify('??')),
        ];
    }
}

