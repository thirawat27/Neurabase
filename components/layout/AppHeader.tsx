"use client";

import { memo } from 'react';
import { Button } from '@/components/ui/button';
import {
    Menu, Loader2, Cpu, Settings
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

interface AppHeaderProps {
    isSidebarOpen: boolean;
    onToggleSidebar: () => void;
    t: any;
    selectedModel: string | null;
    status: 'idle' | 'loading' | 'ready' | 'error';
    progress: { progress: number; text: string };
    onOpenModelSelector: () => void;
    onOpenSettings: () => void;
}

export const AppHeader = memo(function AppHeader({
    isSidebarOpen,
    onToggleSidebar,
    t,
    selectedModel,
    status,
    progress,
    onOpenModelSelector,
    onOpenSettings
}: AppHeaderProps) {
    return (
        <header className="h-16 border-b flex items-center justify-between px-6 bg-background/80 backdrop-blur-xl z-10 shrink-0">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="h-9 w-9 rounded-xl hover:bg-accent">
                    <Menu className="h-5 w-5" />
                </Button>
                <div className="h-4 w-px bg-border/60 mx-1" />
                <div className="flex flex-col">
                    <h1 className="font-bold text-sm tracking-tight capitalize">
                        Neurabase Agent
                    </h1>
                    <p className="text-[10px] text-muted-foreground font-medium">{selectedModel || 'No Model Engine'}</p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                {status === 'ready' ? (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onOpenModelSelector}
                        className="h-9 rounded-xl border-primary/20 bg-primary/5 hover:bg-primary/10 gap-2 px-4 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <span className="max-w-[120px] truncate text-xs font-bold tracking-tight">{selectedModel}</span>
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onOpenModelSelector}
                        className="h-9 rounded-xl gap-2 px-4 hover:border-primary/50"
                    >
                        {status === 'loading' ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                                <span className="text-xs font-bold">{Math.round(progress.progress)}% {t.models.load}</span>
                            </>
                        ) : (
                            <>
                                <Cpu className="h-4 w-4 text-muted-foreground" />
                                <span className="text-xs font-bold">{t.chat.connect}</span>
                            </>
                        )}
                    </Button>
                )}
                <div className="h-8 w-[1px] bg-border/60 mx-1" />
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-xl text-muted-foreground hover:bg-accent"
                    onClick={onOpenSettings}
                >
                    <Settings className="h-5 w-5" />
                </Button>
                <div className="h-8 w-[1px] bg-border/60 mx-1" />
                <ThemeToggle />
            </div>
        </header>
    );
});
