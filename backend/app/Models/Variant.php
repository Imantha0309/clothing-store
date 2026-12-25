<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property string $product_id
 * @property string $sku
 * @property string $size
 * @property string $color
 * @property int $price_minor
 * @property int $stock
 * @property-read int|string|null $id
 *
 * @method BelongsTo product()
 */
class Variant extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'sku',
        'size',
        'color',
        'price_minor',
        'stock',
    ];

    protected $casts = [
        'price_minor' => 'integer',
        'stock' => 'integer',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }
}
