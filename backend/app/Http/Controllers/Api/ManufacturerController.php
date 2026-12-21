<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Manufacturer\IndexManufacturerRequest;
use App\Http\Requests\Manufacturer\StoreManufacturerRequest;
use App\Http\Requests\Manufacturer\UpdateManufacturerRequest;
use App\Http\Resources\ManufacturerResource;
use App\Models\Manufacturer;
use App\Services\ManufacturerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/**
 * RESTful API controller for managing Manufacturer resources.
 */
class ManufacturerController extends Controller
{
    /**
     * Initializes the controller with its service dependency.
     *
     * @param ManufacturerService $o_manufacturer_service Business logic service for manufacturers.
     */
    public function __construct(
        private readonly ManufacturerService $o_manufacturer_service
    ) {}

    /**
     * Returns a paginated list of manufacturers with optional name search.
     *
     * @param IndexManufacturerRequest $o_request Validated index request.
     * @return AnonymousResourceCollection
     */
    public function index(IndexManufacturerRequest $o_request): AnonymousResourceCollection
    {
        $a_params = $o_request->validated();
        $i_per_page = isset($a_params['i_per_page']) ? (int) $a_params['i_per_page'] : 15;
        $text_search = trim((string) ($a_params['text_search'] ?? ''));

        $o_query = Manufacturer::query()
            ->with('country')
            ->withCount(['cars', 'dealers', 'carModels'])
            ->orderBy('text_name');

        if ($text_search !== '') {
            if (DB::getDriverName() === 'pgsql') {
                $o_query->where('text_name', 'ilike', '%'.$text_search.'%');
            } else {
                $o_query->whereRaw('LOWER(text_name) LIKE ?', ['%'.mb_strtolower($text_search).'%']);
            }
        }

        return ManufacturerResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new manufacturer record.
     *
     * @param StoreManufacturerRequest $o_request Validated store request.
     * @return JsonResponse
     */
    public function store(StoreManufacturerRequest $o_request): JsonResponse
    {
        $o_manufacturer = $this->o_manufacturer_service->create($o_request->validated());

        return (new ManufacturerResource($o_manufacturer))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Returns a single manufacturer record with car and dealer counts.
     *
     * @param Manufacturer $manufacturer Route-bound manufacturer model.
     * @return ManufacturerResource
     */
    public function show(Manufacturer $manufacturer): ManufacturerResource
    {
        return new ManufacturerResource($manufacturer->load('country')->loadCount(['cars', 'dealers', 'carModels']));
    }

    /**
     * Updates an existing manufacturer record.
     *
     * @param UpdateManufacturerRequest $o_request Validated update request.
     * @param Manufacturer $manufacturer Route-bound manufacturer model.
     * @return ManufacturerResource
     */
    public function update(UpdateManufacturerRequest $o_request, Manufacturer $manufacturer): ManufacturerResource
    {
        $o_updated = $this->o_manufacturer_service->update($manufacturer, $o_request->validated());

        return new ManufacturerResource($o_updated);
    }

    /**
     * Deletes a manufacturer record if it has no associated cars.
     *
     * @param Manufacturer $manufacturer Route-bound manufacturer model.
     * @return Response
     */
    public function destroy(Manufacturer $manufacturer): Response
    {
        $this->o_manufacturer_service->delete($manufacturer);

        return response()->noContent();
    }
}
