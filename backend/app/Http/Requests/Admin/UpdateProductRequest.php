<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'slug' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'gender' => ['sometimes', 'string', 'in:women,men'],
            'category' => ['sometimes', 'string', 'in:tops,bottoms,dresses,outerwear,accessories'],
            'drop' => ['sometimes', 'string', 'max:255'],
            'images' => ['nullable', 'array'],
            'images.*' => ['string'],
            'fabric' => ['nullable', 'string', 'max:255'],
            'care' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', 'string', 'in:draft,published'],
        ];
    }
}
