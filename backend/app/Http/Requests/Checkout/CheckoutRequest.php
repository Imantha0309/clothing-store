<?php

namespace App\Http\Requests\Checkout;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'provider' => ['required', 'string', 'in:lankapay,visa_master,koko,cod'],
            'idempotency_key' => ['required', 'string', 'max:120'],
            'simulation' => ['nullable', 'string', 'in:success,failure,timeout'],
            'address' => ['required', 'array'],
            'address.name' => ['required', 'string', 'max:120'],
            'address.line1' => ['required', 'string', 'max:255'],
            'address.line2' => ['nullable', 'string', 'max:255'],
            'address.city' => ['required', 'string', 'max:120'],
            'address.postal_code' => ['nullable', 'string', 'max:30'],
            'address.country' => ['required', 'string', 'max:2'],
            'address.phone' => ['nullable', 'string', 'max:40'],
        ];
    }
}
