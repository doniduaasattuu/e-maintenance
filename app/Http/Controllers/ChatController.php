<?php

namespace App\Http\Controllers;

use App\Ai\Agents\ChatAgent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class ChatController extends Controller
{
    public $models = [
        [
            'id' => 'gemini-2.5-pro',
            'name' => 'Gemini 2.5 Pro',
            'description' => 'Lebih akurat untuk analisis kompleks.',
        ],
        [
            'id' => 'gemini-3.1-pro-preview',
            'name' => 'Gemini 3.1 Pro (Preview)',
            'description' => 'Versi pratinjau untuk penalaran tingkat lanjut dan tugas kompleks.',
        ],
        [
            'id' => 'gemini-3-flash-preview',
            'name' => 'Gemini 3 Flash (Preview)',
            'description' => 'Versi pratinjau yang dioptimalkan untuk kecepatan tinggi dan efisiensi.',
        ],
        [
            'id' => 'gemini-2.5-pro',
            'name' => 'Gemini 2.5 Pro (Alternative)',
            'description' => 'Model stabil untuk tugas analisis mendalam.',
        ],
        [
            'id' => 'gemini-3.5-flash-lite',
            'name' => 'Gemini 3.5 Flash Lite',
            'description' => 'Model ultra-ringan yang sangat cepat untuk tugas berulang sederhana.',
        ],
        [
            'id' => 'gemini-3.8-flash',
            'name' => 'Gemini 3.8 Flash',
            'description' => 'Generasi baru model cepat dengan keseimbangan performa dan latensi.',
        ],
        [
            'id' => 'gemma-4-31b-it',
            'name' => 'Gemma 4 (31B IT)',
            'description' => 'Model open-weights berukuran 31B yang di-fine-tune untuk instruksi.',
        ],
        [
            'id' => 'gemma-4-26b-a4b-it',
            'name' => 'Gemma 4 (26B A4B IT)',
            'description' => 'Model open-weights efisien dengan arsitektur khusus untuk instruksi kompleks.',
        ],
    ];

    public function index()
    {
        Gate::authorize('index_aiassistant');

        return Inertia::render("chat", [
            'models' => $this->models,
        ]);
    }

    public function send(Request $request)
    {
        $allowedModels = implode(',', array_column($this->models, 'id'));

        $request->validate([
            'message' => 'required|string',
            'model'   => 'nullable|string|in:' . $allowedModels,
        ]);

        $agent = new ChatAgent();

        $response = $agent->prompt(
            prompt: $request->message,
            model: $request->model ?? 'gemini-3.5-flash-lite',
        );

        return response()->json([
            'status' => 'success',
            'message' => (string) $response,
        ]);
    }
}
