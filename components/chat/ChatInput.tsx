"use client";

import { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StopCircle, Send } from 'lucide-react';

interface ChatInputProps {
    input: string;
    setInput: (value: string) => void;
    status: 'idle' | 'loading' | 'ready' | 'error';
    isGenerating: boolean;
    onSend: () => void;
    onStop: () => void;
    t: any;
}

export const ChatInput = memo(function ChatInput({
    input,
    setInput,
    status,
    isGenerating,
    onSend,
    onStop,
    t
}: ChatInputProps) {
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    };

    return (
        <div className="p-6 lg:p-10 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none sticky bottom-0 z-20">
            <div className="mx-auto max-w-3xl flex gap-3 relative pointer-events-auto">
                <div className="relative flex-1 group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-blue-500/30 rounded-[2rem] blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={status === 'ready' ? t.chat.placeholder : t.chat.placeholderInit}
                        disabled={status !== 'ready' || isGenerating}
                        className="pr-16 py-8 text-base rounded-[1.5rem] bg-card/80 backdrop-blur-2xl shadow-2xl border-border/50 focus:border-primary/50 focus:ring-0 placeholder:text-muted-foreground/50 transition-all"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {isGenerating ? (
                            <Button
                                size="icon"
                                variant="destructive"
                                onClick={onStop}
                                className="h-11 w-11 rounded-2xl shadow-lg shadow-destructive/30 hover:scale-105 active:scale-95 transition-all"
                            >
                                <StopCircle className="h-5 w-5 fill-current" />
                            </Button>
                        ) : (
                            <Button
                                size="icon"
                                onClick={onSend}
                                disabled={!input.trim() || status !== 'ready'}
                                className="h-11 w-11 rounded-2xl shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-all"
                            >
                                <Send className="h-5 w-5" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex items-center justify-center gap-4 mt-4">
                <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest opacity-60">
                    {t.chat.privacyMobile}
                </p>
                <div className="h-1 w-1 rounded-full bg-border" />
                <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest opacity-60">
                    {t.chat.privacyMobile2}
                </p>
            </div>
        </div>
    );
});
