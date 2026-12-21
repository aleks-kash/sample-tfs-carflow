<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MetaService;
use Illuminate\Http\JsonResponse;

/**
 * Provides reference metadata and normalized filter options for the frontend UI.
 */
class MetaController extends Controller
{
    /**
     * Initializes the controller with its metadata service dependency.
     *
     * @param MetaService $o_meta_service Metadata caching service.
     */
    public function __construct(
        private readonly MetaService $o_meta_service
    ) {}

    /**
     * Returns all available cached filter options.
     *
     * @return JsonResponse
     */
    public function filters(): JsonResponse
    {
        return response()->json($this->o_meta_service->getFilters());
    }
}
