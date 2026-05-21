<?php

namespace App\Imports;

use Illuminate\Validation\ValidationException;
use App\Models\Product;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Validator;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Illuminate\Support\Facades\DB;

/**
 * Class ProductsImport
 * * Handles bulk data extraction and structural validation from uploaded Excel/CSV files.
 * Validates entries row-by-row, isolates duplicate identities, locks special characters, 
 * and hydrates the database using atomicity via database transactions.
 * * @package App\Imports
 */
class ProductsImport implements ToCollection, WithHeadingRow
{
    /**
     * Validates each row and collects errors, if any. If there are errors, it throws a ValidationException with all the error messages.
     *
     * @param Collection $rows The collection of rows to validate.
     * @return void
     */
    public function collection(Collection $rows)
    {
        // Validates that the file is not empty.
        if ($rows->isEmpty()) {
            throw new ValidationException(
                Validator::make([], []), 
                response()->json(['errors' => ['El archivo está vacío.']], 422)
            );
        }

        // Validates that the file has the required columns.
        $firstRow = $rows->first()->keys()->toArray();
        $requiredHeaders = ['name', 'price', 'description', 'quantity', 'image_url'];
        $missingHeaders = [];

        foreach ($requiredHeaders as $header) {
            if (!in_array($header, $firstRow)) {
                $missingHeaders[] = $header;
            }
        }
        if (!empty($missingHeaders)) {
            throw new ValidationException(
                Validator::make([], []), 
                response()->json(['errors' => ['Estructura de Archivo Inválida. Faltan las siguientes columnas: ' . implode(', ', $missingHeaders)]], 422)
            );
        }
        
        // Validates each row and collects errors, if any. If there are errors, it throws a ValidationException with all the error messages.
        $noSpecialChars = 'regex:/^[^\'"`´¨]*$/u';
        $errors = [];
        $processedNames = [];

        foreach ($rows as $index => $row) {
            $realRow = $index + 2;

            $rowData = $row->toArray();

            $validator = Validator::make($row->toArray(), [
                'name' => ['required', 'string', 'max:255', $noSpecialChars],
                'price' => ['required', 'numeric', 'min:0'],
                'description' => ['required', 'string', $noSpecialChars],
                'quantity' => ['nullable', 'integer', 'min:0'],
                'image_url' => ['nullable', 'url'],
            ],[
                'name.required' => 'El nombre es obligatorio.',
                'name.string' => 'El nombre debe ser un texto.',
                'name.max' => 'El nombre es muy largo (máximo 255).',
                'name.regex' => 'El nombre contiene caracteres prohibidos.',
                'name.distinct' => 'El nombre debe ser único en el archivo.',

                'price.required' => 'El precio es obligatorio.',
                'price.numeric' => 'El precio debe ser un número.',
                'price.min' => 'El precio debe ser un número positivo.',

                'description.required' => 'La descripción es obligatoria.',
                'description.regex' => 'La descripción contiene caracteres prohibidos.',
                'description.string' => 'La descripción debe ser un texto.',

                'quantity.integer' => 'La cantidad debe ser un número entero.',
                'quantity.min' => 'La cantidad debe ser un número positivo.',

                'image_url.url' => 'La URL no es válida.',
            ]);

            if ($validator->fails()) {
                foreach ($validator->errors()->all() as $message) {
                    $errors[] = "Fila {$realRow}: {$message}";
                }
            }
            
            // Validates that the name is unique in the file, ignoring case and extra spaces. If there are duplicates, it adds an error message to the errors array.
            if(!empty($rowData['name'])) {
                $cleanName = strtolower(trim($rowData['name']));
                $cleanName = preg_replace('/\s+/', ' ', $cleanName);

                if (in_array($cleanName, $processedNames)) {
                    $errors[] = "Fila {$realRow}: El nombre '{$rowData['name']}' se repite en el archivo.";
                } else {
                    $processedNames[] = $cleanName;
                }
            }

        }

        if (!empty($errors)) {
            throw new ValidationException(
                Validator::make([], []), 
                response()->json(['errors' => $errors], 422)
            );
        }

        DB::transaction(function () use ($rows) {
            Product::truncate(); 
            foreach ($rows as $row) {
                Product::create([
                    'name' => $row['name'],
                    'price' => $row['price'],
                    'description' => $row['description'],
                    'quantity' => $row['quantity'] ?? 0,
                    'image_url' => $row['image_url'] ?? null,
                ]);
            }
        });
    }
}