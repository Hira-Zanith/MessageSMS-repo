<?php

namespace App\Imports;

use App\Models\Contact;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ContactsImport implements ToCollection, WithHeadingRow
{
    public int $totalRows = 0;
    public int $successRows = 0;
    public int $failedRows = 0;

    public function __construct(
        protected int $contactImportId
    ) {
    }

    public function collection(Collection $rows)
    {
        $userId = Auth::id();
        $seen = [];

        foreach ($rows as $row) {
            $this->totalRows++;

            $phone = trim((string) ($row['phone'] ?? ''));

            // phone ទទេ ឬស្ទួនក្នុងឯកសារតែមួយ
            if ($phone === '' || isset($seen[$phone])) {
                $this->failedRows++;
                continue;
            }
            $seen[$phone] = true;

            $exists = Contact::where('user_id', $userId)
                ->where('phone', $phone)
                ->exists();

            if ($exists) {
                $this->failedRows++;
                continue;
            }

            Contact::create([
                'user_id'           => $userId,
                'contact_import_id' => $this->contactImportId,
                'name'              => $phone, // ប្រើ phone ជាឈ្មោះ បើមិនប្តូរ column ជា nullable
                'phone'             => $phone,
                'is_active'         => true,
            ]);

            $this->successRows++;
        }
    }
}