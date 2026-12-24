<?php

namespace App\Http\Requests\Checkout;

use Illuminate\Foundation\Http\FormRequest;

class WebhookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'provider' => ['required', 'string', 'in:lankapay,visa_master,koko,cod'],
            'event_id' => ['required', 'string', 'max:255'],
            'provider_ref' => ['required', 'string', 'max:255'],
            'status' => ['required', 'string', 'in:succeeded,failed,timed_out'],
        ];
    }
}
