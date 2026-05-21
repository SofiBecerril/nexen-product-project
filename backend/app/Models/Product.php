<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Class Product
 * * Represents the Product data model interacting with the database warehouse.
 * Defines fillable attributes for secure mass assignment during bulk synchronization 
 * and real-time updates.
 * * @package App\Models
 * * @property int $id Unique record identifier.
 * @property string $name Unique name of the product.
 * @property float $price Unit price in MXN decimal format.
 * @property string $description General product specifications.
 * @property int $quantity Current inventory stock level.
 * @property string|null $image_url Optional illustrative remote image link.
 * @property \Carbon\Carbon|null $created_at Timestamp of record creation.
 * @property \Carbon\Carbon|null $updated_at Timestamp of last record mutation.
 */
class Product extends Model
{
    protected $fillable = [
        'name',
        'price',
        'description',
        'quantity',
        'image_url',
    ];
}
