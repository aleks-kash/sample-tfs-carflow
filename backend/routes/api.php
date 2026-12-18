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
 * Metadata endpoint providing filter options for the frontend.
 */
Route::get('/meta/filters', [MetaController::class, 'filters']);

/**
 * RESTful CRUD resources for reference tables and core fleet entities.
 */
Route::apiResource('countries', CountryController::class);
Route::apiResource('cities', CityController::class);
Route::apiResource('car-models', CarModelController::class);
Route::apiResource('manufacturers', ManufacturerController::class);
Route::apiResource('dealers', DealerController::class);
Route::apiResource('cars', CarController::class);
