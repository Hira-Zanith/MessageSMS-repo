<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ContactImport extends Model
{
    protected $fillable = [
        'user_id',
        'file_name',
        'file_path',
        'total_rows',
        'success_rows',
        'failed_rows',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function contacts(): HasMany
    {
        return $this->hasMany(Contact::class, 'contact_import_id');
    }
}