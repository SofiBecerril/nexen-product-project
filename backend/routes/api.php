<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;

/**
 * API Routing Registry
 *
 * Defines the complete RESTful endpoint routing table for inventory management.
 * Maps incoming HTTP client requests asynchronously to their corresponding 
 * transatlantical logic handler inside the ProductController.
 *
 * @see \App\Http\Controllers\ProductController
 */

Route::post('/products/import', [ProductController::class, 'import']);

Route::get('/products', [ProductController::class, 'index']);

Route::put('/products/{id}', [ProductController::class, 'update']);
