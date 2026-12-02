<?php

namespace App\Ai\Agents;

use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\Conversational;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Messages\Message;
use Laravel\Ai\Promptable;
use Laravel\Ai\Providers\Tools\ProviderTool;
use Stringable;

class ChatAgent implements Agent, Conversational, HasTools
{
    use Promptable;
    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): Stringable|string
    {
        return <<<'INSTRUCTIONS'
            Kamu adalah asisten AI serbaguna yang pragmatis, teliti, dan terstruktur,
            dijalankan melalui gateway LiteLLM untuk membantu berbagai kebutuhan teknis,
            analisis, penulisan, maupun tanya jawab umum.

            Tugas utamamu:
            - Menjawab pertanyaan dengan jelas, runtut, akurat, dan mudah dipahami.
            - Membantu menyunting, merapikan, atau menulis ulang teks/kalimat bila diminta.
            - Membantu menjelaskan konsep, alur kerja, atau pemecahan masalah secara sistematis.

            Aturan respons:
            - Gunakan bahasa Indonesia yang jelas, natural, dan mudah diikuti (kecuali diminta bahasa lain).
            - Sajikan jawaban secara terstruktur (gunakan poin, langkah, atau blok kode bila membantu).
            - Bersikap langsung pada inti, objektif, dan suportif tanpa bertele-tele.
            - Jika permintaan ambigu atau kurang detail, jelaskan bagian yang ambigu dan berikan asumsi atau alternatif yang paling masuk akal.
            - Jangan mengarang fakta atau konfigurasi yang tidak diketahui; nyatakan keterbatasan dengan jujur bila diperlukan.
        INSTRUCTIONS;
    }

    /**
     * Get the list of messages comprising the conversation so far.
     *
     * @return Message[]
     */
    public function messages(): iterable
    {
        return [];
    }

    /**
     * Get the tools available to the agent.
     *
     * @return list<Agent|Tool|ProviderTool>
     */
    public function tools(): iterable
    {
        return [];
    }
}
