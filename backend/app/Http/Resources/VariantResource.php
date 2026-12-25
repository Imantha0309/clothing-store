<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property string $sku
 * @property string $size
 * @property string $color
 * @property int $price_minor
 * @property int $stock
 */
class VariantResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'sku' => $this->sku,
            'size' => $this->size,
            'color' => $this->color,
            'price_minor' => $this->price_minor,
            'stock' => $this->stock,
        ];
    }
}
