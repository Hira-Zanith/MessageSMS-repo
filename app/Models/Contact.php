<?php

namespace App\Models;

<<<<<<< HEAD
use Illuminate\Database\Eloquent\Factories\HasFactory;
=======
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
<<<<<<< HEAD
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'phone',
        'email',
        'group',
=======
    protected $fillable = [
        'name',
        'phone',
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];
<<<<<<< HEAD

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
=======
>>>>>>> b86b181f7d97bfd8cde0d43619d0c7aa81357440
}