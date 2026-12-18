<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CityResource;
use App\Models\City;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * RESTful API controller for managing City reference records.
 */
class CityController extends Controller
{
    /**
     * Returns a paginated list of cities, optionally filtered by `k_country`.
     *
     * @param Request $o_request Current HTTP request.
     * @return AnonymousResourceCollection
     */
    public function index(Request $o_request): AnonymousResourceCollection
    {
        $i_per_page = min(100, max(1, (int) $o_request->integer('i_per_page', 50)));
        $k_country = $o_request->query('k_country');

        $o_query = City::query()
            ->with('country')
            ->withCount('dealers')
            ->orderBy('text_name');

        if ($k_country !== null && $k_country !== '') {
            $o_query->where('k_country', (int) $k_country);
        }

        return CityResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new city record within a country.
     *
     * @param Request $o_request Current HTTP request.
     * @return JsonResponse
     */
    public function store(Request $o_request): JsonResponse
    {
        $k_country = (int) $o_request->input('k_country');
        $a_data = $o_request->validate([
            'k_country' => ['required', 'integer', 'exists:countries,k_country'],
            'text_name' => [
                'required',
                'string',
                'max:120',
                Rule::unique('cities', 'text_name')->where('k_country', $k_country),
            ],
        ]);

        $o_city = City::query()->create($a_data)->load('country')->loadCount('dealers');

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
     * @param Request $o_request Current HTTP request.
     * @param City $city Route-bound city model.
     * @return CityResource
     */
    public function update(Request $o_request, City $city): CityResource
    {
        $k_country = (int) ($o_request->input('k_country') ?? $city->k_country);
        $a_data = $o_request->validate([
            'k_country' => ['sometimes', 'required', 'integer', 'exists:countries,k_country'],
            'text_name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('cities', 'text_name')
                    ->where('k_country', $k_country)
                    ->ignore($city->k_city, 'k_city'),
            ],
        ]);

        $city->update($a_data);

        return new CityResource($city->fresh(['country'])?->loadCount('dealers') ?? $city);
    }

    /**
     * Deletes a city if no dealers reference it.
     *
     * @param City $city Route-bound city model.
     * @return Response
     *
     * @throws ValidationException When dealers still reference this city.
     */
    public function destroy(City $city): Response
    {
        if ($city->dealers()->exists()) {
            throw ValidationException::withMessages([
                'k_city' => ['Cannot delete city that still has dealers assigned.'],
            ]);
        }

        $city->delete();

        return response()->noContent();
    }
}

