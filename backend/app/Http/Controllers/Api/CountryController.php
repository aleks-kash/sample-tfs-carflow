<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CountryResource;
use App\Models\Country;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * RESTful API controller for managing Country reference records.
 */
class CountryController extends Controller
{
    /**
     * Returns a paginated list of countries ordered by name.
     *
     * @param Request $o_request Current HTTP request.
     * @return AnonymousResourceCollection
     */
    public function index(Request $o_request): AnonymousResourceCollection
    {
        $i_per_page = min(100, max(1, (int) $o_request->integer('i_per_page', 50)));

        $o_query = Country::query()
            ->withCount(['cities', 'manufacturers'])
            ->orderBy('text_name');

        return CountryResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new country record.
     *
     * @param Request $o_request Current HTTP request.
     * @return JsonResponse
     */
    public function store(Request $o_request): JsonResponse
    {
        $a_data = $o_request->validate([
            'text_name' => ['required', 'string', 'max:120', 'unique:countries,text_name'],
            's_code' => ['required', 'string', 'max:8', 'unique:countries,s_code'],
        ]);
        $a_data['s_code'] = strtoupper($a_data['s_code']);

        $o_country = Country::query()->create($a_data)->loadCount(['cities', 'manufacturers']);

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
     * @param Request $o_request Current HTTP request.
     * @param Country $country Route-bound country model.
     * @return CountryResource
     */
    public function update(Request $o_request, Country $country): CountryResource
    {
        $a_data = $o_request->validate([
            'text_name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('countries', 'text_name')->ignore($country->k_country, 'k_country'),
            ],
            's_code' => [
                'sometimes',
                'required',
                'string',
                'max:8',
                Rule::unique('countries', 's_code')->ignore($country->k_country, 'k_country'),
            ],
        ]);
        if (isset($a_data['s_code'])) {
            $a_data['s_code'] = strtoupper($a_data['s_code']);
        }

        $country->update($a_data);

        return new CountryResource($country->fresh()?->loadCount(['cities', 'manufacturers']) ?? $country);
    }

    /**
     * Deletes a country if no cities or manufacturers reference it.
     *
     * @param Country $country Route-bound country model.
     * @return Response
     *
     * @throws ValidationException When cities or manufacturers still reference this country.
     */
    public function destroy(Country $country): Response
    {
        if ($country->cities()->exists() || $country->manufacturers()->exists()) {
            throw ValidationException::withMessages([
                'k_country' => ['Cannot delete country that still has cities or manufacturers assigned.'],
            ]);
        }

        $country->delete();

        return response()->noContent();
    }
}

