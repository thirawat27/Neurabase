"use client";

import { useState, useRef, useEffect, memo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Cpu, Plus, MessageSquare, Edit2, Trash2, Check, X, Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { type Conversation } from '@/lib/db';

interface AppSidebarProps {
    isOpen: boolean;
    t: any;
    conversations: Conversation[];
    currentConversationId: number | null;
    selectedModel: string | null;
    onNewChat: () => void;
    onSelectChat: (id: number) => void;
    onDeleteChat: (id: number) => void;
    onRenameChat: (id: number, title: string) => void;
}

export const AppSidebar = memo(function AppSidebar({
    isOpen,
    t,
    conversations,
    currentConversationId,
    selectedModel,
    onNewChat,
    onSelectChat,
    onDeleteChat,
    onRenameChat
}: AppSidebarProps) {
    const [editingChatId, setEditingChatId] = useState<number | null>(null);
    const [editChatTitle, setEditChatTitle] = useState('');

    // Handle renaming
    const startEditing = (e: React.MouseEvent, chat: Conversation) => {
        e.stopPropagation();
        setEditingChatId(chat.id!);
        setEditChatTitle(chat.title);
    };

    const saveEditing = (e: React.MouseEvent | React.KeyboardEvent, id: number) => {
        e.stopPropagation();
        if (!editChatTitle.trim()) return;
        onRenameChat(id, editChatTitle);
        setEditingChatId(null);
    };

    const cancelEditing = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setEditingChatId(null);
        setEditChatTitle('');
    };

    const handleDelete = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this chat?')) {
            onDeleteChat(id);
        }
    };

    const handleRenameKeyDown = (e: React.KeyboardEvent, id: number) => {
        if (e.key === 'Enter') {
            saveEditing(e, id);
        } else if (e.key === 'Escape') {
            cancelEditing();
        }
    };

    return (
        <aside className={cn(
            "bg-card border-r transition-all duration-300 flex flex-col z-20 h-full",
            isOpen ? "w-64" : "w-0 overflow-hidden"
        )}>
            <div className="p-5 border-b flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
                    <Brain className="h-5 w-5 text-primary" />
                </div>
                <span className="font-bold text-xl tracking-tight text-gradient whitespace-nowrap">{t.common.appName}</span>
            </div>

            <div className="flex-1 flex flex-col min-h-0 pt-4">
                <div className="px-5 mb-2 flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground whitespace-nowrap">{t.nav.history}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onNewChat} title={t.nav.newChat}>
                        <Plus className="h-3.5 w-3.5" />
                    </Button>
                </div>

                <ScrollArea className="flex-1 px-3">
                    <div className="space-y-1 pb-4">
                        {conversations.map(c => (
                            <div
                                key={c.id}
                                className={cn(
                                    "group relative w-full rounded-lg transition-all flex items-center gap-2 px-3 py-2.5 cursor-pointer text-xs",
                                    currentConversationId === c.id
                                        ? "bg-primary/10 text-primary font-semibold"
                                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                                )}
                                onClick={() => {
                                    if (editingChatId !== c.id) {
                                        onSelectChat(c.id!);
                                    }
                                }}
                            >
                                {editingChatId === c.id ? (
                                    <div className="flex items-center gap-1 w-full animate-in fade-in zoom-in-95 duration-200">
                                        <Input
                                            value={editChatTitle}
                                            onChange={(e) => setEditChatTitle(e.target.value)}
                                            onKeyDown={(e) => handleRenameKeyDown(e, c.id!)}
                                            onClick={(e) => e.stopPropagation()}
                                            className="h-7 text-xs px-2 py-0 bg-background"
                                            autoFocus
                                        />
                                        <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0 text-green-500 hover:text-green-600 hover:bg-green-500/10" onClick={(e) => saveEditing(e, c.id!)}>
                                            <Check className="h-3 w-3" />
                                        </Button>
                                        <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={cancelEditing}>
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                ) : (
                                    <>
                                        <MessageSquare className={cn("h-3.5 w-3.5 flex-shrink-0 transition-colors", currentConversationId === c.id ? "text-primary" : "opacity-50 group-hover:opacity-100")} />
                                        <span className="truncate flex-1 pr-12">{c.title || 'Untitled Chat'}</span>

                                        {/* Hover Actions */}
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-l from-bg-card via-card to-transparent pl-4">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-6 w-6 hover:bg-background shadow-sm border border-transparent hover:border-border text-muted-foreground hover:text-foreground"
                                                onClick={(e) => startEditing(e, c)}
                                                title="Rename"
                                            >
                                                <Edit2 className="h-3 w-3" />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-6 w-6 hover:bg-background shadow-sm border border-transparent hover:border-border text-muted-foreground hover:text-destructive"
                                                onClick={(e) => handleDelete(e, c.id!)}
                                                title="Delete"
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                        {conversations.length === 0 && (
                            <div className="py-8 text-center opacity-50">
                                <p className="text-[10px]">{t.chat.emptyHistory}</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </div>

            <div className="mt-auto p-4 border-t bg-muted/20 space-y-4">
                <div className="flex items-center gap-3 px-3 py-3 bg-background/50 rounded-xl border border-border/50">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-green-400 to-blue-500 animate-pulse-dot shadow-sm" />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">Local Engine</p>
                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">{t.models.active}</p>
                    </div>
                </div>
            </div>
        </aside>
    );
});
