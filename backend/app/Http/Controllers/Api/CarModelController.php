<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CarModelResource;
use App\Models\CarModel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * RESTful API controller for managing CarModel reference records.
 */
class CarModelController extends Controller
{
    /**
     * Returns a paginated list of car models, optionally filtered by `k_manufacturer`.
     *
     * @param Request $o_request Current HTTP request.
     * @return AnonymousResourceCollection
     */
    public function index(Request $o_request): AnonymousResourceCollection
    {
        $i_per_page = min(100, max(1, (int) $o_request->integer('i_per_page', 50)));
        $k_manufacturer = $o_request->query('k_manufacturer');

        $o_query = CarModel::query()
            ->with('manufacturer.country')
            ->withCount('cars')
            ->orderBy('text_name');

        if ($k_manufacturer !== null && $k_manufacturer !== '') {
            $o_query->where('k_manufacturer', (int) $k_manufacturer);
        }

        return CarModelResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new car model record for a manufacturer.
     *
     * @param Request $o_request Current HTTP request.
     * @return JsonResponse
     */
    public function store(Request $o_request): JsonResponse
    {
        $k_manufacturer = (int) $o_request->input('k_manufacturer');
        $a_data = $o_request->validate([
            'k_manufacturer' => ['required', 'integer', 'exists:manufacturers,k_manufacturer'],
            'text_name' => [
                'required',
                'string',
                'max:120',
                Rule::unique('car_models', 'text_name')->where('k_manufacturer', $k_manufacturer),
            ],
        ]);

        $o_model = CarModel::query()
            ->create($a_data)
            ->load('manufacturer.country')
            ->loadCount('cars');

        return (new CarModelResource($o_model))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Returns a single car model record.
     *
     * @param CarModel $car_model Route-bound car model.
     * @return CarModelResource
     */
    public function show(CarModel $car_model): CarModelResource
    {
        return new CarModelResource($car_model->load('manufacturer.country')->loadCount('cars'));
    }

    /**
     * Updates an existing car model record.
     *
     * @param Request $o_request Current HTTP request.
     * @param CarModel $car_model Route-bound car model.
     * @return CarModelResource
     */
    public function update(Request $o_request, CarModel $car_model): CarModelResource
    {
        $k_manufacturer = (int) ($o_request->input('k_manufacturer') ?? $car_model->k_manufacturer);
        $a_data = $o_request->validate([
            'k_manufacturer' => ['sometimes', 'required', 'integer', 'exists:manufacturers,k_manufacturer'],
            'text_name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('car_models', 'text_name')
                    ->where('k_manufacturer', $k_manufacturer)
                    ->ignore($car_model->k_car_model, 'k_car_model'),
            ],
        ]);

        $car_model->update($a_data);

        return new CarModelResource($car_model->fresh(['manufacturer.country'])?->loadCount('cars') ?? $car_model);
    }

    /**
     * Deletes a car model if no cars reference it.
     *
     * @param CarModel $car_model Route-bound car model.
     * @return Response
     *
     * @throws ValidationException When cars still reference this model.
     */
    public function destroy(CarModel $car_model): Response
    {
        if ($car_model->cars()->exists()) {
            throw ValidationException::withMessages([
                'k_car_model' => ['Cannot delete car model that still has cars assigned.'],
            ]);
        }

        $car_model->delete();

        return response()->noContent();
    }
}

