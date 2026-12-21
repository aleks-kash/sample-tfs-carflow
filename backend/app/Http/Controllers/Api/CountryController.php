<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Country\IndexCountryRequest;
use App\Http\Requests\Country\StoreCountryRequest;
use App\Http\Requests\Country\UpdateCountryRequest;
use App\Http\Resources\CountryResource;
use App\Models\Country;
use App\Services\CountryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * RESTful API controller for managing Country reference records.
 */
class CountryController extends Controller
{
    /**
     * Initializes the controller with its service dependency.
     *
     * @param CountryService $o_country_service Business logic service for countries.
     */
    public function __construct(
        private readonly CountryService $o_country_service
    ) {}

    /**
     * Returns a paginated list of countries ordered by name.
     *
     * @param IndexCountryRequest $o_request Validated index request.
     * @return AnonymousResourceCollection
     */
    public function index(IndexCountryRequest $o_request): AnonymousResourceCollection
    {
        $a_params = $o_request->validated();
        $i_per_page = isset($a_params['i_per_page']) ? (int) $a_params['i_per_page'] : 50;

        $o_query = Country::query()
            ->withCount(['cities', 'manufacturers'])
            ->orderBy('text_name');

        return CountryResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new country record.
     *
     * @param StoreCountryRequest $o_request Validated store request.
     * @return JsonResponse
     */
    public function store(StoreCountryRequest $o_request): JsonResponse
    {
        $o_country = $this->o_country_service->create($o_request->validated());

        return (new CountryResource($o_country))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Returns a single country record.
     *
     * @param Country $country Route-bound country model.
     * @return CountryResource
     */
    public function show(Country $country): CountryResource
    {
        return new CountryResource($country->loadCount(['cities', 'manufacturers']));
    }

    /**
     * Updates an existing country record.
     *
     * @param UpdateCountryRequest $o_request Validated update request.
     * @param Country $country Route-bound country model.
     * @return CountryResource
     */
    public function update(UpdateCountryRequest $o_request, Country $country): CountryResource
    {
        $o_updated = $this->o_country_service->update($country, $o_request->validated());

        return new CountryResource($o_updated);
    }

    /**
     * Deletes a country record if unused.
     *
     * @param Country $country Route-bound country model.
     * @return Response
     */
    public function destroy(Country $country): Response
    {
        $this->o_country_service->delete($country);

        return response()->noContent();
    }
}
