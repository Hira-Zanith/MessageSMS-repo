<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Campaign extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'message',  
        'contact_import_ids',
        'status',
        'scheduled_at',
        'total_contacts',
        'total_imported_contacts',
        'sent_count',
        'failed_count',
    ];

    protected $casts = [
        'contact_import_ids' => 'array',
        'scheduled_at' => 'datetime',
        'total_contacts' => 'integer',
        'sent_count' => 'integer',
        'failed_count' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function contacts()
    {
        return $this->belongsToMany(
            Contact::class,
            'campaign_contacts'
        );
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}