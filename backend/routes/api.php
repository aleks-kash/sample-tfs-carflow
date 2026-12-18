<?php

use App\Http\Controllers\Api\CarController;
use App\Http\Controllers\Api\CarModelController;
use App\Http\Controllers\Api\CityController;
use App\Http\Controllers\Api\CountryController;
use App\Http\Controllers\Api\DealerController;
use App\Http\Controllers\Api\ManufacturerController;
use App\Http\Controllers\Api\MetaController;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

/**
 * Health check endpoint for service monitoring.
 */
Route::get('/health', static function (): JsonResponse {
    return response()->json(['status' => 'ok']);
});

/**
 * Versioned v1 RESTful API endpoints protected by rate limiting (`throttle:api`).
 */
Route::prefix('v1')
    ->middleware('throttle:api')
    ->group(static function (): void {
        Route::get('/meta/filters', [MetaController::class, 'filters']);

        Route::apiResource('countries', CountryController::class);
        Route::apiResource('cities', CityController::class);
        Route::apiResource('car-models', CarModelController::class);
        Route::apiResource('manufacturers', ManufacturerController::class);
        Route::apiResource('dealers', DealerController::class);
        Route::apiResource('cars', CarController::class);
    });
