<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SmsMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'message_id',
        'user_id',
        'campaign_id',
        'to',
        'from',
        'message',
        'provider',
        'provider_message_id',
        'status',
        'error_code',
        'error_message',
        'delivered_at',
    ];

    protected $casts = [
        'delivered_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function applicationMessage(): BelongsTo
    {
        return $this->belongsTo(
            Message::class,
            'message_id'
        );
    }
}