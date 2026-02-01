"use client";

import { useTheme } from 'next-themes';
import { useLanguage } from '@/components/LanguageProvider';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Settings, Moon, Sun, Monitor, Languages, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface SettingsModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
    const { theme, setTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();

    return (
        <Dialog open={open} onOpenChange={onOpenChange} className="sm:max-w-md">
            <DialogContent className="rounded-[2rem] p-0 overflow-hidden border-border/50 shadow-2xl bg-card/95 backdrop-blur-xl">
                <div className="p-6 border-b border-border/50 bg-muted/20">
                    <DialogTitle className="flex items-center gap-3 text-xl">
                        <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                            <Settings className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <span className="font-bold tracking-tight">{t.common.settings}</span>
                            <span className="text-xs font-medium text-muted-foreground font-sans">Preferences</span>
                        </div>
                    </DialogTitle>
                </div>

                <div className="p-6 space-y-8">
                    {/* Language Settings */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground uppercase tracking-wider">
                            <Languages className="h-4 w-4" />
                            {t.common.language}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setLanguage('en')}
                                className={cn(
                                    "relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 group overflow-hidden",
                                    language === 'en'
                                        ? "border-primary bg-primary/5 shadow-inner"
                                        : "border-transparent bg-muted/50 hover:bg-muted hover:scale-[1.02]"
                                )}
                            >
                                <div className="text-3xl mb-2 grayscale group-hover:grayscale-0 transition-all duration-300">🇺🇸</div>
                                <div className="font-bold text-sm">English</div>
                                <div className="text-[10px] text-muted-foreground font-medium opacity-70">US English</div>
                                {language === 'en' && (
                                    <div className="absolute top-3 right-3 text-primary animate-in zoom-in spin-in-90 duration-300">
                                        <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                                            <Check className="h-3 w-3 text-primary-foreground" />
                                        </div>
                                    </div>
                                )}
                            </button>
                            <button
                                onClick={() => setLanguage('th')}
                                className={cn(
                                    "relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 group overflow-hidden",
                                    language === 'th'
                                        ? "border-primary bg-primary/5 shadow-inner"
                                        : "border-transparent bg-muted/50 hover:bg-muted hover:scale-[1.02]"
                                )}
                            >
                                <div className="text-3xl mb-2 grayscale group-hover:grayscale-0 transition-all duration-300">🇹🇭</div>
                                <div className="font-bold text-sm">ภาษาไทย</div>
                                <div className="text-[10px] text-muted-foreground font-medium opacity-70">Thai</div>
                                {language === 'th' && (
                                    <div className="absolute top-3 right-3 text-primary animate-in zoom-in spin-in-90 duration-300">
                                        <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                                            <Check className="h-3 w-3 text-primary-foreground" />
                                        </div>
                                    </div>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="h-px bg-border/50 mx-2" />

                    {/* Theme Settings */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground uppercase tracking-wider">
                            <Monitor className="h-4 w-4" />
                            {t.common.theme}
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { id: 'light', icon: Sun, label: t.common.light },
                                { id: 'dark', icon: Moon, label: t.common.dark },
                                { id: 'system', icon: Monitor, label: t.common.system }
                            ].map((item) => {
                                const Icon = item.icon;
                                const isActive = theme === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => setTheme(item.id)}
                                        className={cn(
                                            "flex flex-col items-center justify-center p-4 rounded-2xl border-2 gap-3 transition-all duration-300",
                                            isActive
                                                ? "border-primary bg-primary/5 shadow-sm text-primary scale-105"
                                                : "border-transparent bg-muted/50 hover:bg-muted hover:scale-105 text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        <Icon className={cn("h-6 w-6", isActive && "fill-current animate-pulse-slow")} />
                                        <span className="text-xs font-bold">{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-muted/30 border-t border-border/50 text-center">
                    <p className="text-[10px] text-muted-foreground font-medium">Neurabase Local AI • v1.0.0</p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
