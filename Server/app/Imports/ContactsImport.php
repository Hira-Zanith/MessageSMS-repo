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

    public function collection(Collection $rows)
    {
        foreach ($rows as $row) {
            $this->totalRows++;

            $name = trim((string) ($row['name'] ?? ''));
            $phone = trim((string) ($row['phone'] ?? ''));
            $email = trim((string) ($row['email'] ?? ''));
            $group = trim((string) ($row['group'] ?? ''));

            if ($name === '' || $phone === '') {
                $this->failedRows++;
                continue;
            }

            $exists = Contact::where('user_id', Auth::id())
                ->where('phone', $phone)
                ->exists();

            if ($exists) {
                $this->failedRows++;
                continue;
            }

            Contact::create([
                'user_id' => Auth::id(),
                'name' => $name,
                'phone' => $phone,
                'email' => $email !== '' ? $email : null,
                'group' => $group !== '' ? $group : null,
                'is_active' => true,
            ]);

            $this->successRows++;
        }
    }
}