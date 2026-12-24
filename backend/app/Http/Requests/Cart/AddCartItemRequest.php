<?php

namespace App\Http\Requests\Cart;

use Illuminate\Foundation\Http\FormRequest;

class AddCartItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_slug' => ['required', 'string', 'max:255'],
            'variant_sku' => ['required', 'string', 'max:255'],
            'qty' => ['required', 'integer', 'min:1', 'max:10'],
        ];
    }
}
