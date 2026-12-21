<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CarModel\IndexCarModelRequest;
use App\Http\Requests\CarModel\StoreCarModelRequest;
use App\Http\Requests\CarModel\UpdateCarModelRequest;
use App\Http\Resources\CarModelResource;
use App\Models\CarModel;
use App\Services\CarModelService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * RESTful API controller for managing CarModel reference records.
 */
class CarModelController extends Controller
{
    /**
     * Initializes the controller with its service dependency.
     *
     * @param CarModelService $o_car_model_service Business logic service for car models.
     */
    public function __construct(
        private readonly CarModelService $o_car_model_service
    ) {}

    /**
     * Returns a paginated list of car models, optionally filtered by `k_manufacturer`.
     *
     * @param IndexCarModelRequest $o_request Validated index request.
     * @return AnonymousResourceCollection
     */
    public function index(IndexCarModelRequest $o_request): AnonymousResourceCollection
    {
        $a_params = $o_request->validated();
        $i_per_page = isset($a_params['i_per_page']) ? (int) $a_params['i_per_page'] : 50;

        $o_query = CarModel::query()
            ->with('manufacturer.country')
            ->withCount('cars')
            ->orderBy('text_name');

        if (isset($a_params['k_manufacturer'])) {
            $o_query->where('k_manufacturer', (int) $a_params['k_manufacturer']);
        }

        return CarModelResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new car model record.
     *
     * @param StoreCarModelRequest $o_request Validated store request.
     * @return JsonResponse
     */
    public function store(StoreCarModelRequest $o_request): JsonResponse
    {
        $o_model = $this->o_car_model_service->create($o_request->validated());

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
     * @param UpdateCarModelRequest $o_request Validated update request.
     * @param CarModel $car_model Route-bound car model.
     * @return CarModelResource
     */
    public function update(UpdateCarModelRequest $o_request, CarModel $car_model): CarModelResource
    {
        $o_updated = $this->o_car_model_service->update($car_model, $o_request->validated());

        return new CarModelResource($o_updated);
    }

    /**
     * Deletes a car model record if unused.
     *
     * @param CarModel $car_model Route-bound car model.
     * @return Response
     */
    public function destroy(CarModel $car_model): Response
    {
        $this->o_car_model_service->delete($car_model);

        return response()->noContent();
    }
}
