<?php

namespace App\Http\Controllers;

use App\Ai\Agents\ChatAgent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class ChatController extends Controller
{
    public function index()
    {
        Gate::authorize('index_aiassistant');
        return Inertia::render("chat");
    }

    public function send(Request $request)
    {
        $request->validate([
            'message' => 'required|string'
        ]);

        $agent = new ChatAgent();

        $response = $agent->prompt(
            prompt: $request->message,
            model: 'gemini-2.5-pro'
        );

        return response()->json([
            'status' => 'success',
            'message' => (string) $response,
        ]);
    }
}
