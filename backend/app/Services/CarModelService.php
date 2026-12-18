<?php

namespace App\Services;

use App\Models\CarModel;
use Illuminate\Validation\ValidationException;

/**
 * Business logic service for managing CarModel reference entities.
 */
class CarModelService
{
    /**
     * Creates a new car model record for a manufacturer.
     *
     * @param array{k_manufacturer: int, text_name: string} $a_data Validated car model payload.
     * @return CarModel
     */
    public function create(array $a_data): CarModel
    {
        /** @var CarModel $o_car_model */
        $o_car_model = CarModel::query()->create($a_data);

        return $o_car_model->load('manufacturer.country')->loadCount('cars');
    }

    /**
     * Updates an existing car model record.
     *
     * @param CarModel $o_car_model CarModel instance to update.
     * @param array{k_manufacturer?: int, text_name?: string} $a_data Validated update payload.
     * @return CarModel
     */
    public function update(CarModel $o_car_model, array $a_data): CarModel
    {
        $o_car_model->update($a_data);

        return $o_car_model->fresh(['manufacturer.country'])?->loadCount('cars') ?? $o_car_model;
    }

    /**
     * Deletes a car model if no cars reference it.
     *
     * @param CarModel $o_car_model CarModel instance to delete.
     * @return void
     *
     * @throws ValidationException When cars still reference this model.
     */
    public function delete(CarModel $o_car_model): void
    {
        if ($o_car_model->cars()->exists()) {
            throw ValidationException::withMessages([
                'k_car_model' => ['Cannot delete car model that still has cars assigned.'],
            ]);
        }

        $o_car_model->delete();
    }
}

