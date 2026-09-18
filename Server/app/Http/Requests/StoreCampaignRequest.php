<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCampaignRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'message' => [
                'required',
                'string',
            ],

            'contact_ids' => [
                'required',
                'array',
                'min:1',
            ],

            'contact_ids.*' => [
                'integer',
                'exists:contacts,id',
            ],

            'scheduled_at' => [
                'nullable',
                'date',
                'after:now',
            ],
        ];
    }
}