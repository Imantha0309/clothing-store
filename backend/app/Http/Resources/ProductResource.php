<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use MongoDB\BSON\ObjectId;

/**
 * @property-read ObjectId|string|null $id
 * @property string $slug
 * @property string $name
 * @property string $gender
 * @property string $category
 * @property string $drop
 * @property string|null $description
 * @property string $status
 * @property array $images
 * @property string|null $fabric
 * @property string|null $care
 * @property int $min_price_minor
 */
class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'gender' => $this->gender,
            'category' => $this->category,
            'drop' => $this->drop,
            'description' => $this->description,
            'status' => $this->status,
            'images' => $this->images ?? [],
            'fabric' => $this->fabric,
            'care' => $this->care,
            'min_price_minor' => $this->min_price_minor,
            'variants' => VariantResource::collection($this->whenLoaded('variants')),
        ];
    }
}
