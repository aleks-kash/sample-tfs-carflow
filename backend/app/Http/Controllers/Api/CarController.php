<?php

namespace App\Http\Controllers\Api;

use App\Filters\CarFilter;
use App\Http\Controllers\Controller;
use App\Http\Requests\Car\IndexCarRequest;
use App\Http\Requests\Car\StoreCarRequest;
use App\Http\Requests\Car\UpdateCarRequest;
use App\Http\Resources\CarResource;
use App\Models\Car;
use App\Services\CarService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * RESTful API controller for managing Car resources.
 */
class CarController extends Controller
{
    /**
     * Initializes the controller with its service and filter dependencies.
     *
     * @param CarService $o_car_service Business logic service for cars.
     * @param CarFilter $o_car_filter Query filter for cars.
     */
    public function __construct(
        private readonly CarService $o_car_service,
        private readonly CarFilter $o_car_filter
    ) {}

    /**
     * Returns a paginated, filtered list of cars.
     *
     * @param IndexCarRequest $o_request Validated index request.
     * @return AnonymousResourceCollection
     */
    public function index(IndexCarRequest $o_request): AnonymousResourceCollection
    {
        $a_params = $o_request->validated();
        $i_per_page = isset($a_params['i_per_page']) ? (int) $a_params['i_per_page'] : 15;

        $o_query = Car::query()->with(['carModel.manufacturer.country', 'dealer.city.country']);
        $this->o_car_filter->apply($o_query, $a_params);

        return CarResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new car record.
     *
     * @param StoreCarRequest $o_request Validated store request.
     * @return JsonResponse
     */
    public function store(StoreCarRequest $o_request): JsonResponse
    {
        $o_car = $this->o_car_service->create($o_request->validated());

        return (new CarResource($o_car))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Returns a single car record with its manufacturer and dealer.
     *
     * @param Car $car Route-bound car model.
     * @return CarResource
     */
    public function show(Car $car): CarResource
    {
        return new CarResource($car->load(['carModel.manufacturer.country', 'dealer.city.country']));
    }

    /**
     * Updates an existing car record.
     *
     * @param UpdateCarRequest $o_request Validated update request.
     * @param Car $car Route-bound car model.
     * @return CarResource
     */
    public function update(UpdateCarRequest $o_request, Car $car): CarResource
    {
        $o_updated = $this->o_car_service->update($car, $o_request->validated());

        return new CarResource($o_updated);
    }

    /**
     * Deletes a car record.
     *
     * @param Car $car Route-bound car model.
     * @return Response
     */
    public function destroy(Car $car): Response
    {
        $this->o_car_service->delete($car);

        return response()->noContent();
    }
}
