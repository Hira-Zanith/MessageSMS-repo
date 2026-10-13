<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ImportContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'extensions:csv,xlsx,xls',
                'mimetypes:text/csv,text/plain,application/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/CDFV2,application/octet-stream',
                'max:10240',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required'    => 'សូមជ្រើសរើសឯកសារ។',
            'file.file'        => 'ឯកសារមិនត្រឹមត្រូវ។',
            'file.extensions'  => 'ឯកសារត្រូវតែជាប្រភេទ csv, xlsx ឬ xls។',
            'file.mimetypes'   => 'ប្រភេទឯកសារមិនត្រូវបានគាំទ្រ។',
            'file.max'         => 'ទំហំឯកសារមិនត្រូវលើស 10MB ទេ។',
        ];
    }
}