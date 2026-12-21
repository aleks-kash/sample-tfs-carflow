<?php

namespace App\Services;

use App\Models\Car;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Business logic service for managing Car entities and validating dealer-manufacturer links.
 */
class CarService
{
    /**
     * Creates a new car after verifying dealer-manufacturer authorization via the car model.
     *
     * @param array{
     *     k_car_model: int,
     *     k_dealer?: int|null,
     *     id_size: int,
     *     id_color: int,
     *     id_fuel: int,
     *     i_year: int,
     *     m_price: numeric-string|int|float
     * } $a_data Validated car payload.
     * @return Car
     */
    public function create(array $a_data): Car
    {
        /** @var Car $o_car */
        $o_car = DB::transaction(function () use ($a_data): Car {
            $this->assertDealerRepresentsCarModel(
                (int) $a_data['k_car_model'],
                isset($a_data['k_dealer']) ? (int) $a_data['k_dealer'] : null
            );

            /** @var Car $o_created */
            $o_created = Car::query()->create($a_data);

            return $o_created;
        });

        return $o_car->load(['carModel.manufacturer.country', 'dealer.city.country']);
    }

    /**
     * Updates an existing car after verifying dealer-manufacturer authorization via the car model.
     *
     * @param Car $o_car Car model instance to update.
     * @param array{
     *     k_car_model?: int,
     *     k_dealer?: int|null,
     *     id_size?: int,
     *     id_color?: int,
     *     id_fuel?: int,
     *     i_year?: int,
     *     m_price?: numeric-string|int|float
     * } $a_data Validated update payload.
     * @return Car
     */
    public function update(Car $o_car, array $a_data): Car
    {
        DB::transaction(function () use ($o_car, $a_data): void {
            $k_car_model = isset($a_data['k_car_model'])
                ? (int) $a_data['k_car_model']
                : (int) $o_car->k_car_model;

            $k_dealer = array_key_exists('k_dealer', $a_data)
                ? ($a_data['k_dealer'] !== null ? (int) $a_data['k_dealer'] : null)
                : ($o_car->k_dealer !== null ? (int) $o_car->k_dealer : null);

            $this->assertDealerRepresentsCarModel($k_car_model, $k_dealer);

            $o_car->update($a_data);
        });

        return $o_car->fresh(['carModel.manufacturer.country', 'dealer.city.country']) ?? $o_car;
    }

    /**
     * Deletes a car record.
     *
     * @param Car $o_car Car model instance to delete.
     * @return void
     */
    public function delete(Car $o_car): void
    {
        $o_car->delete();
    }

    /**
     * Ensures that if a dealer is assigned, the dealer represents the car model's manufacturer.
     *
     * @param int $k_car_model CarModel primary key.
     * @param int|null $k_dealer Optional dealer primary key.
     * @return void
     *
     * @throws ValidationException When the dealer does not represent the model's manufacturer.
     */
    private function assertDealerRepresentsCarModel(int $k_car_model, ?int $k_dealer): void
    {
        if ($k_dealer === null) {
            return;
        }

        $is_linked = DB::table('car_models')
            ->join('manufacturer_dealer', 'car_models.k_manufacturer', '=', 'manufacturer_dealer.k_manufacturer')
            ->where('car_models.k_car_model', $k_car_model)
            ->where('manufacturer_dealer.k_dealer', $k_dealer)
            ->exists();

        if (!$is_linked) {
            throw ValidationException::withMessages([
                'k_dealer' => ['The selected dealer does not represent the specified manufacturer.'],
            ]);
        }
    }
}
