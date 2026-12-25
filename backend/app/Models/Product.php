<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use MongoDB\Bson\ObjectId;
use MongoDB\Laravel\Eloquent\Model as Eloquent;

/**
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property string $gender
 * @property string $category
 * @property string $drop
 * @property array $images
 * @property string|null $fabric
 * @property string|null $care
 * @property string $status
 * @property int $min_price_minor
 * @property-read ObjectId|string|null $id
 *
 * @method HasMany variants()
 */
class Product extends Eloquent
{
    use HasFactory;

    protected $connection = 'mongodb';

    protected $collection = 'products';

    protected $fillable = [
        'name',
        'slug',
        'description',
        'gender',
        'category',
        'drop',
        'images',
        'fabric',
        'care',
        'status',
        'min_price_minor',
    ];

    protected $casts = [
        'images' => 'array',
        'min_price_minor' => 'integer',
    ];

    protected $attributes = [
        'status' => 'published',
        'min_price_minor' => 0,
    ];

    public function variants(): HasMany
    {
        return $this->hasMany(Variant::class, 'product_id');
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    public function scopeByGender($query, $gender)
    {
        return $query->where('gender', $gender);
    }

    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }

    public function scopeByDrop($query, $drop)
    {
        return $query->where('drop', $drop);
    }

    public function refreshMinPriceMinor(): void
    {
        $min = (int) ($this->variants()->min('price_minor') ?? 0);
        $this->update(['min_price_minor' => $min]);
    }
}
