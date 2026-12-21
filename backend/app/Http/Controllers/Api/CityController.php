<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\City\IndexCityRequest;
use App\Http\Requests\City\StoreCityRequest;
use App\Http\Requests\City\UpdateCityRequest;
use App\Http\Resources\CityResource;
use App\Models\City;
use App\Services\CityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * RESTful API controller for managing City reference records.
 */
class CityController extends Controller
{
    /**
     * Initializes the controller with its service dependency.
     *
     * @param CityService $o_city_service Business logic service for cities.
     */
    public function __construct(
        private readonly CityService $o_city_service
    ) {}

    /**
     * Returns a paginated list of cities, optionally filtered by `k_country`.
     *
     * @param IndexCityRequest $o_request Validated index request.
     * @return AnonymousResourceCollection
     */
    public function index(IndexCityRequest $o_request): AnonymousResourceCollection
    {
        $a_params = $o_request->validated();
        $i_per_page = isset($a_params['i_per_page']) ? (int) $a_params['i_per_page'] : 50;

        $o_query = City::query()
            ->with('country')
            ->withCount('dealers')
            ->orderBy('text_name');

        if (isset($a_params['k_country'])) {
            $o_query->where('k_country', (int) $a_params['k_country']);
        }

        return CityResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new city record.
     *
     * @param StoreCityRequest $o_request Validated store request.
     * @return JsonResponse
     */
    public function store(StoreCityRequest $o_request): JsonResponse
    {
        $o_city = $this->o_city_service->create($o_request->validated());

        return (new CityResource($o_city))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Returns a single city record.
     *
     * @param City $city Route-bound city model.
     * @return CityResource
     */
    public function show(City $city): CityResource
    {
        return new CityResource($city->load('country')->loadCount('dealers'));
    }

    /**
     * Updates an existing city record.
     *
     * @param UpdateCityRequest $o_request Validated update request.
     * @param City $city Route-bound city model.
     * @return CityResource
     */
    public function update(UpdateCityRequest $o_request, City $city): CityResource
    {
        $o_updated = $this->o_city_service->update($city, $o_request->validated());

        return new CityResource($o_updated);
    }

    /**
     * Deletes a city record if unused.
     *
     * @param City $city Route-bound city model.
     * @return Response
     */
    public function destroy(City $city): Response
    {
        $this->o_city_service->delete($city);

        return response()->noContent();
    }
}
