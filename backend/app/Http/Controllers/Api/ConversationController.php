<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ConversationController extends Controller
{
    public function index(Request $request)
    {
        $conversations = $request->user()->conversations()
            ->with(['users' => function ($query) {
                $query->select('users.id', 'users.name', 'users.email');
            }])
            ->with(['messages' => function ($query) {
                $query->latest()->first();
            }])
            ->get();

        return response()->json($conversations);
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        $authUser = $request->user();
        $otherUser = User::findOrFail($request->user_id);

        $existingConversation = DB::table('conversation_user')
            ->where('user_id', $authUser->id)
            ->whereIn('conversation_id', function ($query) use ($otherUser) {
                $query->select('conversation_id')
                    ->from('conversation_user')
                    ->where('user_id', $otherUser->id);
            })
            ->first();

        if ($existingConversation) {
            $conversation = Conversation::find($existingConversation->conversation_id);
            return response()->json($conversation, 200);
        }

        $conversation = Conversation::create();
        $conversation->users()->attach([$authUser->id, $otherUser->id]);

        return response()->json($conversation, 201);
    }

    public function show(Request $request, Conversation $conversation)
    {
        if (!$conversation->users()->where('user_id', $request->user()->id)->exists()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $conversation->load(['users' => function ($query) {
            $query->select('users.id', 'users.name', 'users.email');
        }]);

        return response()->json($conversation);
    }
}
