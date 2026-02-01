"use client";

import { useState, useMemo, useEffect } from 'react';
import { Search, X, Cpu, Zap, Star, Rocket, Target, Check, Download, Code, Heart, Clock } from 'lucide-react';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
    getAvailableModels,
    getModelsByCategory,
    MODEL_CATEGORIES,
    type AvailableModel,
    type ModelCategory
} from '@/hooks/useWebLLM';
import {
    getFavoriteModels,
    toggleFavoriteModel,
    getRecentModels,
    addRecentModel,
} from '@/lib/modelPreferences';
import { useLanguage } from '@/components/LanguageProvider';

interface ModelSelectorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedModel: string | null;
    onSelectModel: (modelId: string) => void;
    status: 'idle' | 'loading' | 'ready' | 'error';
}

const categoryIcons: Record<ModelCategory, React.ReactNode> = {
    lightweight: <Zap className="h-4 w-4" />,
    balanced: <Star className="h-4 w-4" />,
    powerful: <Rocket className="h-4 w-4" />,
    specialized: <Target className="h-4 w-4" />,
    coding: <Code className="h-4 w-4" />,
};

function ModelCard({
    model,
    isSelected,
    isActive,
    isFavorite,
    isLoading,
    onSelect,
    onToggleFavorite,
}: {
    model: AvailableModel;
    isSelected: boolean;
    isActive: boolean;
    isFavorite: boolean;
    isLoading: boolean;
    onSelect: () => void;
    onToggleFavorite: (e: React.MouseEvent) => void;
}) {
    return (
        <div
            onClick={isLoading ? undefined : onSelect}
            className={cn(
                "w-full p-4 rounded-xl border text-left transition-all relative block",
                isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-primary/50 hover:bg-accent/50",
                isSelected && "border-primary bg-primary/5"
            )}
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{model.name}</span>
                        {model.recommended && (
                            <Badge variant="secondary" className="bg-primary/10 text-primary text-[10px] h-4 px-1.5">
                                Recommended
                            </Badge>
                        )}
                        {isActive && (
                            <Badge variant="outline" className="text-green-600 border-green-300 text-[10px] h-4 px-1.5 gap-1">
                                <Check className="h-2 w-2" />
                                Active
                            </Badge>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                        {model.description}
                    </p>
                </div>

                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={onToggleFavorite}
                            className="p-1 hover:bg-muted rounded-md transition-colors"
                        >
                            <Heart
                                className={cn(
                                    "h-4 w-4 transition-colors",
                                    isFavorite ? "text-red-500 fill-red-500" : "text-muted-foreground hover:text-red-400"
                                )}
                            />
                        </button>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Download className="h-3.5 w-3.5" />
                            {model.size}
                        </div>
                    </div>
                    {model.ramRequired && (
                        <span className="text-[10px] text-muted-foreground">
                            RAM: {model.ramRequired}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

export function ModelSelector({
    open,
    onOpenChange,
    selectedModel,
    onSelectModel,
    status,
}: ModelSelectorProps) {
    const { t } = useLanguage();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<ModelCategory | 'all'>('all');
    const [favorites, setFavorites] = useState<string[]>([]);
    const [recentModels, setRecentModels] = useState<string[]>([]);

    const allModels = useMemo(() => getAvailableModels(), []);

    // Load favorites and recent models
    useEffect(() => {
        if (open) {
            loadPreferences();
        }
    }, [open]);

    const loadPreferences = async () => {
        const [favs, recent] = await Promise.all([
            getFavoriteModels(),
            getRecentModels(),
        ]);
        setFavorites(favs);
        setRecentModels(recent);
    };

    const filteredModels = useMemo(() => {
        let models = selectedCategory === 'all'
            ? allModels
            : getModelsByCategory(selectedCategory);

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            models = models.filter(
                m =>
                    m.name.toLowerCase().includes(query) ||
                    m.description.toLowerCase().includes(query) ||
                    m.id.toLowerCase().includes(query)
            );
        }

        return models;
    }, [allModels, selectedCategory, searchQuery]);

    const groupedModels = useMemo(() => {
        if (selectedCategory !== 'all') {
            return { [selectedCategory]: filteredModels };
        }

        return MODEL_CATEGORIES.reduce((acc, cat) => {
            const models = filteredModels.filter(m => m.category === cat.key);
            if (models.length > 0) {
                acc[cat.key] = models;
            }
            return acc;
        }, {} as Record<ModelCategory, AvailableModel[]>);
    }, [filteredModels, selectedCategory]);

    const recentModelsList = useMemo(() => {
        return recentModels
            .map(id => allModels.find(m => m.id === id))
            .filter((m): m is AvailableModel => m !== undefined)
            .slice(0, 5);
    }, [recentModels, allModels]);

    const favoriteModelsList = useMemo(() => {
        return favorites
            .map(id => allModels.find(m => m.id === id))
            .filter((m): m is AvailableModel => m !== undefined);
    }, [favorites, allModels]);

    const handleSelectModel = async (modelId: string) => {
        await addRecentModel(modelId);
        onSelectModel(modelId);
        onOpenChange(false);
    };

    const handleToggleFavorite = async (e: React.MouseEvent, modelId: string) => {
        e.stopPropagation();
        await toggleFavoriteModel(modelId);
        await loadPreferences();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <div className="flex flex-col h-full max-h-[85vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                            <Cpu className="h-5 w-5 text-primary" />
                        </div>
                        {t.models.title}
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                        {t.models.subtitle}
                    </p>
                </DialogHeader>

                {/* Search & Filter */}
                <div className="p-4 border-b space-y-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={t.models.search}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* Category Tabs */}
                    <div className="flex gap-2 flex-wrap">
                        <Button
                            variant={selectedCategory === 'all' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedCategory('all')}
                            className="h-8"
                        >
                            {t.models.all}
                        </Button>
                        {MODEL_CATEGORIES.map((cat) => (
                            <Button
                                key={cat.key}
                                variant={selectedCategory === cat.key ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setSelectedCategory(cat.key)}
                                className="h-8 gap-1.5"
                            >
                                {categoryIcons[cat.key]}
                                {cat.label}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Model List */}
                <ScrollArea className="flex-1 min-h-0">
                    <div className="p-4 space-y-6">
                        {recentModelsList.length > 0 && !searchQuery && selectedCategory === 'all' && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 mb-3">
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.nav.history}</h3>
                                </div>
                                <div className="grid gap-2">
                                    {recentModelsList.map((model) => (
                                        <ModelCard
                                            key={`recent-${model.id}`}
                                            model={model}
                                            isSelected={selectedModel === model.id}
                                            isActive={selectedModel === model.id && status === 'ready'}
                                            isFavorite={favorites.includes(model.id)}
                                            isLoading={status === 'loading'}
                                            onSelect={() => handleSelectModel(model.id)}
                                            onToggleFavorite={(e) => handleToggleFavorite(e, model.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {Object.entries(groupedModels).map(([category, models]) => {
                            const catInfo = MODEL_CATEGORIES.find(c => c.key === category);
                            return (
                                <div key={category} className="space-y-2">
                                    {selectedCategory === 'all' && (
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="text-sm">{catInfo?.icon}</span>
                                            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{catInfo?.label}</h3>
                                        </div>
                                    )}

                                    <div className="grid gap-2">
                                        {models.map((model) => (
                                            <ModelCard
                                                key={model.id}
                                                model={model}
                                                isSelected={selectedModel === model.id}
                                                isActive={selectedModel === model.id && status === 'ready'}
                                                isFavorite={favorites.includes(model.id)}
                                                isLoading={status === 'loading'}
                                                onSelect={() => handleSelectModel(model.id)}
                                                onToggleFavorite={(e) => handleToggleFavorite(e, model.id)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>

                {/* Footer */}
                <div className="p-4 border-t bg-muted/30">
                    <p className="text-[10px] text-muted-foreground text-center">
                        {allModels.length} {t.models.caching}
                    </p>
                </div>
            </div>
        </Dialog>
    );
}
