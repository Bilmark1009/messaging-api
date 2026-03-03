<?php

namespace App\Broadcasting;

use App\Models\Conversation;
use App\Models\User;

class ConversationChannel
{
    /**
     * Create a new channel instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Authenticate the user's access to the channel.
     */
    public function join(User $user, $conversationId): array|bool
    {
        $conversation = Conversation::find($conversationId);
        
        if (!$conversation) {
            return false;
        }

        return $conversation->users()->where('user_id', $user->id)->exists();
    }
}
