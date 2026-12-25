<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVariantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => ['sometimes', 'string', 'max:255', 'exists:products,id'],
            'sku' => ['sometimes', 'string', 'max:255'],
            'size' => ['sometimes', 'string', 'in:XS,S,M,L,XL,ONE'],
            'color' => ['sometimes', 'string', 'max:255'],
            'price_minor' => ['sometimes', 'integer', 'min:0'],
            'stock' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}
