"use client";

import { useEffect, useRef, memo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Cpu, ChevronRight, Star, Code2, BarChart3, Lightbulb } from 'lucide-react';
import { ChatMessage } from '@/components/chat/ChatMessage';

interface ChatInterfaceProps {
    status: 'idle' | 'loading' | 'ready' | 'error';
    t: any;
    onInitialize: () => void;
    messages: any[];
    streamingContent: string;
    onSuggestionClick: (text: string) => void;
}

export const ChatInterface = memo(function ChatInterface({
    status,
    t,
    onInitialize,
    messages,
    streamingContent,
    onSuggestionClick
}: ChatInterfaceProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, streamingContent, status]);

    if (status === 'idle' || status === 'error') {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-8 animate-in fade-in zoom-in-95">
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse-dot" />
                    <div className="relative w-40 h-40 flex items-center justify-center animate-float">
                        <div className="absolute inset-0 bg-primary/20 blur-[50px] rounded-full" />
                        <img src="/Neurabase.png" alt="Neurabase Logo" className="relative h-full w-full object-contain drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]" />
                    </div>
                </div>
                <div className="space-y-4 max-w-lg">
                    <h2 className="text-4xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
                        {t.chat.welcomeTitle}
                    </h2>
                    <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                        {t.chat.welcomeSubtitle}
                    </p>
                </div>
                {status === 'error' && (
                    <div className="text-destructive text-sm font-bold bg-destructive/10 px-6 py-3 rounded-full border border-destructive/20 shadow-sm flex items-center gap-2 animate-shake">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span>
                        </span>
                        Connection failed. System offline.
                    </div>
                )}
                <Button size="lg" onClick={onInitialize} className="relative overflow-hidden rounded-full px-12 h-14 font-bold text-base shadow-xl shadow-primary/25 transition-all hover:scale-105 active:scale-95 group border border-primary/20 bg-background hover:bg-primary/5 text-primary">
                    <span className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    <span className="relative flex items-center gap-2">
                        {t.chat.initialize}
                        <ChevronRight className="h-4 w-4" />
                    </span>
                </Button>
                <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground/50 uppercase tracking-[0.2em] pt-8">
                    <span className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-green-500" />Local Core</span>
                    <span className="h-3 w-px bg-border" />
                    <span className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-blue-500" />Privacy Shield</span>
                    <span className="h-3 w-px bg-border" />
                    <span className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-purple-500" />offline capable</span>
                </div>
            </div>
        );
    }

    return (
        <ScrollArea ref={scrollRef} className="h-full">
            <div className="mx-auto max-w-3xl py-12 px-6 space-y-10">
                {messages.length === 0 && !streamingContent && (
                    <div className="flex flex-col items-center justify-center space-y-8 animate-in slide-in-from-bottom-10 fade-in duration-700 mt-10">
                        <div className="relative">
                            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse-dot" />
                            <div className="relative w-32 h-32 flex items-center justify-center animate-float">
                                <div className="absolute inset-0 bg-primary/20 blur-[40px] rounded-full" />
                                <img src="/Neurabase.png" alt="Neurabase Logo" className="relative h-full w-full object-contain drop-shadow-[0_0_25px_rgba(59,130,246,0.4)]" />
                            </div>
                        </div>
                        <div className="space-y-3 max-w-lg text-center">
                            <h2 className="text-3xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
                                {t.chat.welcomeTitle}
                            </h2>
                            <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                                {t.chat.welcomeSubtitle}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl pt-4">
                            <div className="group p-6 rounded-[1.5rem] border bg-card/50 hover:bg-card hover:border-primary/40 transition-all cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1" onClick={() => onSuggestionClick("Tell me a creative story about a clock that could stop time.")}>
                                <div className="h-10 w-10 rounded-xl bg-orange-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Star className="h-5 w-5 text-orange-600" /></div>
                                <h3 className="font-bold text-sm tracking-tight text-gradient">{t.chat.creative}</h3>
                                <p className="text-[10px] text-muted-foreground mt-1 font-medium leading-relaxed">{t.chat.creativeDesc}</p>
                            </div>
                            <div className="group p-6 rounded-[1.5rem] border bg-card/50 hover:bg-card hover:border-primary/40 transition-all cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1" onClick={() => onSuggestionClick("Write a Python script to analyze a CSV file and plot the data.")}>
                                <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Code2 className="h-5 w-5 text-blue-600" /></div>
                                <h3 className="font-bold text-sm tracking-tight text-gradient">{t.chat.coding}</h3>
                                <p className="text-[10px] text-muted-foreground mt-1 font-medium leading-relaxed">{t.chat.codingDesc}</p>
                            </div>
                            <div className="group p-6 rounded-[1.5rem] border bg-card/50 hover:bg-card hover:border-primary/40 transition-all cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1" onClick={() => onSuggestionClick("Analyze the current trends in AI development and predict future directions.")}>
                                <div className="h-10 w-10 rounded-xl bg-purple-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><BarChart3 className="h-5 w-5 text-purple-600" /></div>
                                <h3 className="font-bold text-sm tracking-tight text-gradient">{t.chat.analysis}</h3>
                                <p className="text-[10px] text-muted-foreground mt-1 font-medium leading-relaxed">{t.chat.analysisDesc}</p>
                            </div>
                            <div className="group p-6 rounded-[1.5rem] border bg-card/50 hover:bg-card hover:border-primary/40 transition-all cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1" onClick={() => onSuggestionClick("Give me 5 innovative ideas for a sustainable smart home app.")}>
                                <div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Lightbulb className="h-5 w-5 text-green-600" /></div>
                                <h3 className="font-bold text-sm tracking-tight text-gradient">{t.chat.brainstorm}</h3>
                                <p className="text-[10px] text-muted-foreground mt-1 font-medium leading-relaxed">{t.chat.brainstormDesc}</p>
                            </div>
                        </div>
                    </div>
                )}
                {messages.map((message, index) => (
                    <ChatMessage
                        key={message.id || index}
                        role={message.role}
                        content={message.content}
                    />
                ))}
                {streamingContent && (
                    <ChatMessage
                        role="assistant"
                        content={streamingContent}
                        isStreaming
                    />
                )}
            </div>
        </ScrollArea>
    );
});
