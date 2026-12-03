import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Bot, Copy, MessageSquare, Send, Sparkles } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

import AppLayout from '@/layouts/app-layout';
import { AIModel, BreadcrumbItem } from '@/types';

import { MarkdownMessage } from '@/components/markdown-message';
import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Button } from '@/components/ui/button';
import { Message, MessageContent, MessageFooter, MessageHeader } from '@/components/ui/message';
import { Textarea } from '@/components/ui/textarea';
import { generateId } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: route('dashboard'),
    },
    {
        title: 'AI Assistance',
        href: route('chat'),
    },
];

type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt: Date;
};

type ChatResponse = {
    status: 'success';
    message: string;
};

const suggestions = [
    'Buatkan format laporan abnormality temuan mesin yang jelas dan ringkas',
    'Susun checklist pengecekan awal saat peralatan mengalami gangguan berulang',
    'Bantu rapikan catatan handover pergantian shift maintenance',
];

interface ChatProps {
    models: AIModel[];
}

export default function Chat({ models }: ChatProps) {
    const [messages, setMessages] = React.useState<ChatMessage[]>([]);
    const [input, setInput] = React.useState('');
    const [processing, setProcessing] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [selectedModel, setSelectedModel] = React.useState(models.find((model) => model.id == 'gemini-3.5-flash-lite')?.id ?? models[0].id);

    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    const messagesEndRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'end',
        });
    }, [messages, processing]);

    const sendMessage = async (message?: string) => {
        const content = (message ?? input).trim();

        if (!content || processing) {
            return;
        }

        const userMessage: ChatMessage = {
            id: generateId(),
            role: 'user',
            content,
            createdAt: new Date(),
        };

        setMessages((previous) => [...previous, userMessage]);
        setInput('');
        setProcessing(true);
        setError(null);

        try {
            const response = await axios.post<ChatResponse>(route('chat.send'), {
                message: content,
                model: selectedModel,
            });

            const assistantMessage: ChatMessage = {
                id: generateId(),
                role: 'assistant',
                content: response.data.message,
                createdAt: new Date(),
            };

            setMessages((previous) => [...previous, assistantMessage]);
        } catch (err) {
            console.error('Chat request failed:', err);

            const errorMessage = axios.isAxiosError(err)
                ? (err.response?.data?.message ?? 'Terjadi kesalahan saat menghubungi AI.')
                : 'Terjadi kesalahan yang tidak diketahui.';

            setError(errorMessage);

            toast.error('Gagal mengirim pesan', {
                description: errorMessage,
            });
        } finally {
            setProcessing(false);
            textareaRef.current?.focus();
        }
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        sendMessage();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    };

    const handleCopy = async (content: string) => {
        try {
            await navigator.clipboard.writeText(content);
            toast.success('Pesan berhasil disalin');
        } catch {
            toast.error('Gagal menyalin pesan');
        }
    };

    const handleRetry = () => {
        const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');

        if (lastUserMessage) {
            sendMessage(lastUserMessage.content);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="AI Assistant" />

            <div className="flex h-[calc(100dvh-8rem)] min-h-125 flex-col">
                {/* Header */}
                <div className="border-b px-4 py-4">
                    <div className="mx-auto flex max-w-4xl items-center gap-3">
                        <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                            <Bot className="size-5" />
                        </div>

                        <div>
                            <h1 className="font-semibold">AI Assistant</h1>

                            <p className="text-muted-foreground text-sm">Powered by Google Gemini</p>
                        </div>

                        <div className="text-muted-foreground ml-auto flex items-center gap-2 text-xs">
                            <span className="size-2 animate-pulse rounded-full bg-green-500" />
                            Online
                        </div>
                    </div>
                </div>

                {/* Conversation */}
                <div className="flex-1 overflow-y-auto px-4">
                    <div className="mx-auto flex max-w-4xl flex-col gap-6 py-6">
                        {messages.length === 0 ? (
                            <div className="flex min-h-87.5 flex-col items-center justify-center text-center">
                                <div className="bg-primary/10 text-primary mb-4 flex size-14 items-center justify-center rounded-2xl">
                                    <Sparkles className="size-7" />
                                </div>

                                <h2 className="text-xl font-semibold">Apa yang bisa saya bantu?</h2>

                                <p className="text-muted-foreground mt-2 max-w-md text-sm">
                                    Tanyakan apa saja. Saya siap membantu menjawab pertanyaan, memperbaiki tulisan, atau menjelaskan konsep.
                                </p>

                                <div className="mt-6 flex w-full max-w-lg flex-col gap-2">
                                    {suggestions.map((suggestion) => (
                                        <Button
                                            key={suggestion}
                                            variant="outline"
                                            className="h-auto justify-start px-4 py-3 text-left whitespace-normal"
                                            disabled={processing}
                                            onClick={() => sendMessage(suggestion)}
                                        >
                                            <MessageSquare className="text-muted-foreground mr-2 size-4 shrink-0" />

                                            {suggestion}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((message) => (
                                <Message key={message.id} align={message.role === 'user' ? 'end' : 'start'}>
                                    <MessageContent className="max-w-full">
                                        <MessageHeader className="text-muted-foreground text-xs">
                                            {message.role === 'user' ? (
                                                'You'
                                            ) : (
                                                <span className="flex items-center justify-between gap-2">
                                                    <Bot className="size-4" /> AI Assistant
                                                </span>
                                            )}
                                        </MessageHeader>

                                        {message.role === 'user' ? (
                                            <Bubble align="end" variant="muted">
                                                <BubbleContent>
                                                    <div className="wrap-break-word whitespace-pre-wrap">{message.content}</div>
                                                </BubbleContent>
                                            </Bubble>
                                        ) : (
                                            <MarkdownMessage content={message.content} />
                                        )}

                                        {message.role === 'assistant' && (
                                            <MessageFooter>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    aria-label="Copy message"
                                                    onClick={() => handleCopy(message.content)}
                                                >
                                                    <Copy className="size-4" />
                                                </Button>
                                            </MessageFooter>
                                        )}
                                    </MessageContent>
                                </Message>
                            ))
                        )}

                        {/* AI Loading */}
                        {processing && (
                            <Message align="start">
                                <MessageContent>
                                    <MessageHeader className="text-muted-foreground text-xs">AI Assistant</MessageHeader>

                                    <div className="text-muted-foreground flex items-center gap-2 py-2 text-sm">
                                        <Sparkles className="text-primary size-4 animate-pulse" />

                                        <span>AI sedang berpikir...</span>

                                        <div className="flex gap-1">
                                            <span className="bg-muted-foreground size-1.5 animate-bounce rounded-full [animation-delay:-0.3s]" />
                                            <span className="bg-muted-foreground size-1.5 animate-bounce rounded-full [animation-delay:-0.15s]" />
                                            <span className="bg-muted-foreground size-1.5 animate-bounce rounded-full" />
                                        </div>
                                    </div>
                                </MessageContent>
                            </Message>
                        )}

                        {/* Error */}
                        {error && (
                            <div className="border-destructive/30 bg-destructive/5 flex items-center justify-between gap-3 rounded-lg border p-3">
                                <p className="text-destructive text-sm">{error}</p>

                                <Button type="button" size="sm" variant="outline" onClick={handleRetry}>
                                    Retry
                                </Button>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Input */}
                <div className="bg-background border-t px-4 py-4">
                    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl">
                        <div className="mb-2 flex items-center justify-between">
                            <label htmlFor="model" className="text-muted-foreground text-xs font-medium">
                                AI Model
                            </label>

                            <select
                                id="model"
                                value={selectedModel}
                                onChange={(event) => setSelectedModel(event.target.value)}
                                disabled={processing}
                                className="border-input bg-background text-foreground focus:ring-ring max-w-xs rounded-lg border px-3 py-1.5 text-xs outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {models.map((model) => (
                                    <option key={model.id} value={model.id}>
                                        {model.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="bg-background focus-within:border-primary/50 focus-within:ring-primary/10 relative rounded-2xl border shadow-sm transition-colors focus-within:ring-2">
                            <Textarea
                                ref={textareaRef}
                                value={input}
                                onChange={(event) => setInput(event.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Tanyakan apa saja..."
                                disabled={processing}
                                rows={1}
                                className="max-h-40 min-h-14 resize-none border-0 bg-transparent px-4 py-4 pr-14 shadow-none focus-visible:ring-0"
                            />

                            <Button
                                type="submit"
                                size="icon"
                                disabled={processing || !input.trim()}
                                className="absolute right-2 bottom-2 size-9 rounded-xl"
                                aria-label="Send message"
                            >
                                <Send className="size-4" />
                            </Button>
                        </div>

                        <div className="mt-2 flex items-center justify-between px-1">
                            <p className="text-muted-foreground text-xs">Enter untuk mengirim · Shift + Enter untuk baris baru</p>

                            <p className="text-muted-foreground text-xs">AI dapat membuat kesalahan</p>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
