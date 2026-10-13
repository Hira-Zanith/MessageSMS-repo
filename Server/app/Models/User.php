<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * User has many Contacts
     */
    public function contacts()
    {
        return $this->hasMany(Contact::class);
    }


    /**
     * User has many Contact Imports
     */
    public function contactImports(): HasMany
    {
        return $this->hasMany(ContactImport::class);
    }

    /**
     * User has many Campaigns
     */
    public function campaigns()
    {
        return $this->hasMany(Campaign::class);
    }

    /**
     * User has many Messages
     */
    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
