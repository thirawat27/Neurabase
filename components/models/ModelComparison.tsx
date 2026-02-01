import { useState, useMemo, useEffect } from 'react';
import { Scale, Cpu, Zap, Star, HardDrive, Globe, Timer, Activity } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { getAvailableModels, type AvailableModel } from '@/hooks/useWebLLM';
import { getAggregatedBenchmarks, type AggregatedBenchmark } from '@/lib/modelBenchmarks';

interface ModelComparisonProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelectModel: (modelId: string) => void;
}

function RatingBar({ value, max = 5, color = 'primary' }: { value: number; max?: number; color?: string }) {
    return (
        <div className="flex gap-0.5">
            {Array.from({ length: max }).map((_, i) => (
                <div
                    key={i}
                    className={cn(
                        "h-2 w-4 rounded-sm",
                        i < value ? `bg-primary` : "bg-muted"
                    )}
                />
            ))}
        </div>
    );
}

function SpeedRating({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
                <Zap
                    key={i}
                    className={cn(
                        "h-3.5 w-3.5",
                        i < rating ? "text-yellow-500 fill-yellow-500" : "text-muted"
                    )}
                />
            ))}
        </div>
    );
}

function QualityRating({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    className={cn(
                        "h-3.5 w-3.5",
                        i < rating ? "text-primary fill-primary" : "text-muted"
                    )}
                />
            ))}
        </div>
    );
}

export function ModelComparison({
    open,
    onOpenChange,
    onSelectModel,
}: ModelComparisonProps) {
    const allModels = useMemo(() => getAvailableModels(), []);
    const [selectedModels, setSelectedModels] = useState<(string | null)[]>([null, null, null]);
    const [benchmarks, setBenchmarks] = useState<AggregatedBenchmark[]>([]);

    // Load benchmarks when dialog opens
    useEffect(() => {
        if (open) {
            getAggregatedBenchmarks().then(setBenchmarks);
        }
    }, [open]);

    const comparedModels = useMemo(() => {
        return selectedModels
            .map(id => allModels.find(m => m.id === id))
            .filter((m): m is AvailableModel => m !== undefined);
    }, [selectedModels, allModels]);

    // Get benchmark for a model
    const getBenchmark = (modelId: string) => {
        return benchmarks.find(b => b.modelId === modelId);
    };

    const handleSelectModel = (index: number, modelId: string) => {
        setSelectedModels(prev => {
            const updated = [...prev];
            updated[index] = modelId === 'none' ? null : modelId;
            return updated;
        });
    };

    const handleLoadModel = (modelId: string) => {
        onSelectModel(modelId);
        onOpenChange(false);
    };

    const getBestFor = (models: AvailableModel[], metric: 'speedRating' | 'qualityRating'): string | null => {
        if (models.length === 0) return null;
        const best = models.reduce((a, b) => ((a[metric] || 0) > (b[metric] || 0) ? a : b));
        return best.id;
    };

    const bestSpeed = getBestFor(comparedModels, 'speedRating');
    const bestQuality = getBestFor(comparedModels, 'qualityRating');

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <div className="flex flex-col h-full max-h-[85vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                            <Scale className="h-5 w-5 text-primary" />
                        </div>
                        Compare Models
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                        Select up to 3 models to compare side-by-side
                    </p>
                </DialogHeader>

                {/* Model Selection */}
                <div className="p-4 border-b bg-muted/30">
                    <div className="grid grid-cols-3 gap-3">
                        {[0, 1, 2].map((index) => (
                            <select
                                key={index}
                                value={selectedModels[index] || 'none'}
                                onChange={(e) => handleSelectModel(index, e.target.value)}
                                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                <option value="none">-- Select Model --</option>
                                {allModels.map((model) => (
                                    <option
                                        key={model.id}
                                        value={model.id}
                                        disabled={selectedModels.includes(model.id) && selectedModels[index] !== model.id}
                                    >
                                        {model.name} ({model.size})
                                    </option>
                                ))}
                            </select>
                        ))}
                    </div>
                </div>

                {/* Comparison Table */}
                <ScrollArea className="flex-1 min-h-0">
                    <div className="p-4">
                        {comparedModels.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                <Scale className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>Select models above to compare</p>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-3 px-4 font-medium text-muted-foreground w-36">
                                            Attribute
                                        </th>
                                        {comparedModels.map((model) => (
                                            <th key={model.id} className="text-left py-3 px-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="font-semibold">{model.name}</span>
                                                    {model.recommended && (
                                                        <Badge variant="secondary" className="w-fit text-[10px] bg-primary/10 text-primary">
                                                            Recommended
                                                        </Badge>
                                                    )}
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Size */}
                                    <tr className="border-b hover:bg-muted/30">
                                        <td className="py-3 px-4 font-medium flex items-center gap-2">
                                            <HardDrive className="h-4 w-4 text-muted-foreground" />
                                            Size
                                        </td>
                                        {comparedModels.map((model) => (
                                            <td key={model.id} className="py-3 px-4">
                                                {model.size}
                                            </td>
                                        ))}
                                    </tr>

                                    {/* RAM Required */}
                                    <tr className="border-b hover:bg-muted/30">
                                        <td className="py-3 px-4 font-medium flex items-center gap-2">
                                            <Cpu className="h-4 w-4 text-muted-foreground" />
                                            RAM Required
                                        </td>
                                        {comparedModels.map((model) => (
                                            <td key={model.id} className="py-3 px-4">
                                                {model.ramRequired || 'N/A'}
                                            </td>
                                        ))}
                                    </tr>

                                    {/* Speed Rating */}
                                    <tr className="border-b hover:bg-muted/30">
                                        <td className="py-3 px-4 font-medium flex items-center gap-2">
                                            <Zap className="h-4 w-4 text-muted-foreground" />
                                            Speed
                                        </td>
                                        {comparedModels.map((model) => (
                                            <td key={model.id} className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <SpeedRating rating={model.speedRating || 3} />
                                                    {model.id === bestSpeed && comparedModels.length > 1 && (
                                                        <Badge variant="outline" className="text-[10px] text-green-600 border-green-300">
                                                            Fastest
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>

                                    {/* Quality Rating */}
                                    <tr className="border-b hover:bg-muted/30">
                                        <td className="py-3 px-4 font-medium flex items-center gap-2">
                                            <Star className="h-4 w-4 text-muted-foreground" />
                                            Quality
                                        </td>
                                        {comparedModels.map((model) => (
                                            <td key={model.id} className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <QualityRating rating={model.qualityRating || 3} />
                                                    {model.id === bestQuality && comparedModels.length > 1 && (
                                                        <Badge variant="outline" className="text-[10px] text-primary border-primary/30">
                                                            Best Quality
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>

                                    {/* Benchmarks - Tokens/sec (from actual usage) */}
                                    <tr className="border-b hover:bg-muted/30 bg-primary/5">
                                        <td className="py-3 px-4 font-medium flex items-center gap-2">
                                            <Activity className="h-4 w-4 text-primary" />
                                            Tokens/sec
                                        </td>
                                        {comparedModels.map((model) => {
                                            const bench = getBenchmark(model.id);
                                            return (
                                                <td key={model.id} className="py-3 px-4">
                                                    {bench ? (
                                                        <span className="font-mono text-primary font-medium">
                                                            {bench.avgTokensPerSecond.toFixed(1)} tok/s
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground text-xs">No data yet</span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>

                                    {/* Benchmarks - Latency */}
                                    <tr className="border-b hover:bg-muted/30 bg-primary/5">
                                        <td className="py-3 px-4 font-medium flex items-center gap-2">
                                            <Timer className="h-4 w-4 text-primary" />
                                            First Token Latency
                                        </td>
                                        {comparedModels.map((model) => {
                                            const bench = getBenchmark(model.id);
                                            return (
                                                <td key={model.id} className="py-3 px-4">
                                                    {bench ? (
                                                        <span className="font-mono text-primary font-medium">
                                                            {bench.avgLatencyMs.toFixed(0)}ms
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground text-xs">--</span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>

                                    {/* Category */}
                                    <tr className="border-b hover:bg-muted/30">
                                        <td className="py-3 px-4 font-medium">Category</td>
                                        {comparedModels.map((model) => (
                                            <td key={model.id} className="py-3 px-4">
                                                <Badge variant="secondary" className="capitalize text-[10px]">
                                                    {model.category}
                                                </Badge>
                                            </td>
                                        ))}
                                    </tr>

                                    {/* Languages */}
                                    <tr className="border-b hover:bg-muted/30">
                                        <td className="py-3 px-4 font-medium flex items-center gap-2">
                                            <Globe className="h-4 w-4 text-muted-foreground" />
                                            Languages
                                        </td>
                                        {comparedModels.map((model) => (
                                            <td key={model.id} className="py-3 px-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {(model.languages || ['English']).map((lang) => (
                                                        <Badge key={lang} variant="outline" className="text-[10px]">
                                                            {lang}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>

                                    {/* Best For */}
                                    <tr className="hover:bg-muted/30">
                                        <td className="py-3 px-4 font-medium">Best For</td>
                                        {comparedModels.map((model) => (
                                            <td key={model.id} className="py-3 px-4 text-xs text-muted-foreground">
                                                {model.bestFor || model.description}
                                            </td>
                                        ))}
                                    </tr>
                                </tbody>
                            </table>
                        )}
                    </div>
                </ScrollArea>

                {/* Footer with Load Buttons */}
                {comparedModels.length > 0 && (
                    <div className="p-4 border-t bg-muted/30">
                        <div className="flex items-center justify-between gap-4">
                            <p className="text-xs text-muted-foreground">
                                💡 {bestQuality && bestSpeed && bestQuality !== bestSpeed
                                    ? `${allModels.find(m => m.id === bestSpeed)?.name} is fastest, ${allModels.find(m => m.id === bestQuality)?.name} has best quality`
                                    : bestQuality
                                        ? `${allModels.find(m => m.id === bestQuality)?.name} is the best choice overall`
                                        : 'Select more models to see recommendations'
                                }
                            </p>
                            <div className="flex gap-2">
                                {comparedModels.map((model) => (
                                    <Button
                                        key={model.id}
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleLoadModel(model.id)}
                                        className="h-8 text-xs"
                                    >
                                        Load {model.name}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Dialog>
    );
}
