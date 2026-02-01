import { memo, useState } from 'react';
import { User, Bot, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { GenerativeMessage } from '@/components/generative/GenerativeMessage';

interface ChatMessageProps {
    role: 'user' | 'assistant' | 'system';
    content: string;
    isStreaming?: boolean;
}

export const ChatMessage = memo(function ChatMessage({
    role,
    content,
    isStreaming
}: ChatMessageProps) {
    const [copied, setCopied] = useState(false);
    const isUser = role === 'user';

    const handleCopy = async () => {
        await navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div
            className={cn(
                'group flex gap-3 px-4 py-4 animate-in fade-in slide-in-from-bottom-2 duration-300',
                isUser ? 'justify-end' : 'justify-start'
            )}
        >
            {!isUser && (
                <div className="flex-shrink-0">
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 shadow-sm shadow-primary/10">
                        {isStreaming && (
                            <span className="absolute inset-0 rounded-xl bg-primary/10 animate-ping opacity-75" />
                        )}
                        <Bot className="h-4 w-4 text-primary" />
                    </div>
                </div>
            )}

            <div
                className={cn(
                    'relative max-w-[80%] rounded-2xl px-4 py-3',
                    isUser
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                )}
            >
                {isUser ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none text-inherit">
                        <p className="m-0 whitespace-pre-wrap leading-relaxed">
                            {content}
                        </p>
                    </div>
                ) : (
                    <GenerativeMessage content={content} isStreaming={isStreaming} />
                )}

                {!isUser && !isStreaming && content && (
                    <div className="absolute -bottom-8 left-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleCopy}
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-3 w-3 mr-1" />
                                    Copied
                                </>
                            ) : (
                                <>
                                    <Copy className="h-3 w-3 mr-1" />
                                    Copy
                                </>
                            )}
                        </Button>
                    </div>
                )}
            </div>

            {isUser && (
                <div className="flex-shrink-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                        <User className="h-4 w-4 text-secondary-foreground" />
                    </div>
                </div>
            )}
        </div>
    );
});
