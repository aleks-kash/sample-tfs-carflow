<?php

namespace App\Http\Controllers\Api;

use App\Filters\DealerFilter;
use App\Http\Controllers\Controller;
use App\Http\Requests\Dealer\IndexDealerRequest;
use App\Http\Requests\Dealer\StoreDealerRequest;
use App\Http\Requests\Dealer\UpdateDealerRequest;
use App\Http\Resources\DealerResource;
use App\Models\Dealer;
use App\Services\DealerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * RESTful API controller for managing Dealer resources.
 */
class DealerController extends Controller
{
    /**
     * Initializes the controller with its service and filter dependencies.
     *
     * @param DealerService $o_dealer_service Business logic service for dealers.
     * @param DealerFilter $o_dealer_filter Query filter for dealers.
     */
    public function __construct(
        private readonly DealerService $o_dealer_service,
        private readonly DealerFilter $o_dealer_filter
    ) {}

    /**
     * Returns a paginated, filtered list of dealers.
     *
     * @param IndexDealerRequest $o_request Validated index request.
     * @return AnonymousResourceCollection
     */
    public function index(IndexDealerRequest $o_request): AnonymousResourceCollection
    {
        $a_params = $o_request->validated();
        $i_per_page = isset($a_params['i_per_page']) ? (int) $a_params['i_per_page'] : 15;

        $o_query = Dealer::query()
            ->with(['city.country', 'manufacturers.country'])
            ->withCount('cars');
        $this->o_dealer_filter->apply($o_query, $a_params);

        return DealerResource::collection($o_query->paginate($i_per_page));
    }

    /**
     * Creates a new dealer record.
     *
     * @param StoreDealerRequest $o_request Validated store request.
     * @return JsonResponse
     */
    public function store(StoreDealerRequest $o_request): JsonResponse
    {
        $o_dealer = $this->o_dealer_service->create($o_request->validated());

        return (new DealerResource($o_dealer))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Returns a single dealer record with its manufacturers and car count.
     *
     * @param Dealer $dealer Route-bound dealer model.
     * @return DealerResource
     */
    public function show(Dealer $dealer): DealerResource
    {
        return new DealerResource($dealer->load(['city.country', 'manufacturers.country'])->loadCount('cars'));
    }

    /**
     * Updates an existing dealer record.
     *
     * @param UpdateDealerRequest $o_request Validated update request.
     * @param Dealer $dealer Route-bound dealer model.
     * @return DealerResource
     */
    public function update(UpdateDealerRequest $o_request, Dealer $dealer): DealerResource
    {
        $o_updated = $this->o_dealer_service->update($dealer, $o_request->validated());

        return new DealerResource($o_updated);
    }

    /**
     * Deletes a dealer record.
     *
     * @param Dealer $dealer Route-bound dealer model.
     * @return Response
     */
    public function destroy(Dealer $dealer): Response
    {
        $this->o_dealer_service->delete($dealer);

        return response()->noContent();
    }
}
