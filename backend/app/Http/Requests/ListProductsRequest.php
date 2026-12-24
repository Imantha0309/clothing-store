<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ListProductsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'gender' => ['nullable', 'string', 'in:women,men'],
            'category' => ['nullable', 'string', 'in:tops,bottoms,dresses,outerwear,accessories'],
            'drop' => ['nullable', 'string'],
            'size' => ['nullable', 'string', 'in:XS,S,M,L,XL,ONE'],
            'color' => ['nullable', 'string'],
            'min_price' => ['nullable', 'integer', 'min:0'],
            'max_price' => ['nullable', 'integer', 'min:0'],
            'sort' => ['nullable', 'string', 'in:name,-name,price,-price,created_at,-created_at'],
            'page' => ['nullable', 'integer', 'min:1'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'gender.string' => 'The gender must be a valid string.',
            'gender.in' => 'The gender must be women or men.',
            'category.in' => 'The category must be tops, bottoms, dresses, outerwear or accessories.',
            'size.in' => 'The size must be XS, S, M, L, XL or ONE.',
            'sort.in' => 'The sort must be name, price, or created_at, optionally prefixed with "-" for descending.',
        ];
    }

    public function filters(): array
    {
        return [
            'gender' => $this->has('gender') ? (string) $this->string('gender') : null,
            'category' => $this->has('category') ? (string) $this->string('category') : null,
            'drop' => $this->has('drop') ? (string) $this->string('drop') : null,
            'size' => $this->has('size') ? (string) $this->string('size') : null,
            'color' => $this->has('color') ? (string) $this->string('color') : null,
            'min_price' => $this->has('min_price') ? $this->integer('min_price') : null,
            'max_price' => $this->has('max_price') ? $this->integer('max_price') : null,
        ];
    }

    public function sort(): ?string
    {
        return $this->has('sort') ? (string) $this->string('sort') : null;
    }

    public function page(): int
    {
        return (int) $this->integer('page', 1);
    }

    public function limit(): int
    {
        return (int) $this->integer('limit', 15);
    }
}
