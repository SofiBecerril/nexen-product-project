<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use App\Imports\ProductsImport;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\JsonResponse;
use Exception;

/**
 * Class ProductController
 * * Manages the core business logic for products, including bulk asynchronous 
 * importing, catalog queries, and transactional updates with input sanitization.
 * * @package App\Http\Controllers
 */
class ProductController extends Controller
{
    /**
     * Handles the asynchronous bulk import of products from an Excel or CSV file.
     *
     * @param Request $request The incoming HTTP request containing the uploaded file.
     * @return JsonResponse Returns a success message on complete database hydration or error payload.
     */
    public function import(Request $request)
    { 
        // Validates that an Excel file is uploaded.
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv',
        ]);

        // Tries to import the products from the uploaded Excel file.
        try {
            Excel::import(new ProductsImport, $request->file('file'));
            return response()->json([
                'status' => 'success',
                'message' => 'Productos importados exitosamente.'
            ], 200);
            
        } catch (ValidationException $e) {
            return $e->getResponse();

        } catch (Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Ocurrió un error inesperado al importar los productos.',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    /**
     * Reads all products from the database and compiles a catalog collection.
     *
     * @return JsonResponse Returns the JSON array mapping the full operational inventory.
     */
    public function index() {
        try {
            $products = Product::all();

            return response()->json([
                'status' => 'success',
                'data' => $products
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Ocurrió un error inesperado al obtener los productos.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Updates an existing product's attributes in the database with sanitized frontend inputs.
     * * Validates fields against type specifications, numerical boundaries, duplicate identities, 
     * and strictly blocks hazardous characters via regular expressions.
     *
     * @param Request $request The HTTP request payload containing mutation data.
     * @param int $id The unique database record identifier.
     * @return JsonResponse Returns the modified product instance or validation failure vectors.
     */
    public function update(Request $request,int $id) {
        $noSpecialChars = 'regex:/^[^\'"`´¨]*$/u';

        $request->validate([
            'name' => ['required', 'string', 'max:255', $noSpecialChars, 'unique:products,name,' . $id],
            'price' => ['required', 'numeric', 'min:0'],
            'description' => ['required', 'string', $noSpecialChars],
            'quantity' => ['required', 'integer', 'min:0'],    
            'image_url' => ['nullable', 'url'],
        ],
        [
            'name.required' => 'El nombre es requerido.',
            'name.string' => 'El nombre debe ser una cadena de texto.',
            'name.max' => 'El nombre no puede exceder más de 255 caracteres.',
            'name.regex' => 'El nombre no puede contener caracteres especiales como \' " ` ´ ¨.',
            'name.unique' => 'El nombre del producto ya existe.',

            'price.required' => 'El precio es requerido.',
            'price.numeric' => 'El precio debe ser un número.',
            'price.min' => 'El precio debe ser al menos 0.',

            'description.required' => 'La descripción es requerida.',
            'description.string' => 'La descripción debe ser una cadena de texto.',
            'description.regex' => 'La descripción no puede contener caracteres especiales como \' " ` ´ ¨.',

            'quantity.required' => 'La cantidad es requerida.',
            'quantity.integer' => 'La cantidad debe ser un número entero.',
            'quantity.min' => 'La cantidad debe ser al menos 0.',

            'image_url.url' => 'La URL de la imagen debe ser una URL válida.',
        ]);
        
        try {
            $product = Product::find($id);
            
            if (!$product) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Producto no encontrado.'
                ], 404);
            }

            $product->update($request->all());
            return response()->json([
                'status' => 'success',
                'message' => 'Producto actualizado exitosamente.',
                'data' => $product
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Ocurrió un error inesperado al actualizar el producto.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
