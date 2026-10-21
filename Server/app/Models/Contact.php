<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'phone',
        'email',
        'group',
        'is_active',
        'contact_import_id',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Contact belongs to User
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Contact belongs to many Campaigns
     */
    public function campaigns()
    {
        return $this->belongsToMany(
            Campaign::class,
            'campaign_contacts'
        );
    }

    /**
     * Contact has many Messages
     */
    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
