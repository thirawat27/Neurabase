"use client";

import { memo } from 'react';
import { type AnalysisCardData } from '@/lib/toolCalling';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export const AnalysisCard = memo(function AnalysisCard({ data }: { data: AnalysisCardData }) {
    return (
        <div className="my-4 grid grid-cols-2 md:grid-cols-3 gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {data.metrics.map((metric, i) => (
                <div key={i} className="rounded-xl border bg-card p-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="h-12 w-12 text-primary" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl font-bold tracking-tight">{metric.value}</span>
                        {metric.trend && (
                            <span className={cn(
                                "flex items-center text-xs font-medium rounded-full px-1.5 py-0.5",
                                metric.trend === 'up' ? "text-green-500 bg-green-500/10" :
                                    metric.trend === 'down' ? "text-red-500 bg-red-500/10" :
                                        "text-muted-foreground bg-muted"
                            )}>
                                {metric.trend === 'up' ? <TrendingUp className="h-3 w-3 mr-1" /> :
                                    metric.trend === 'down' ? <TrendingDown className="h-3 w-3 mr-1" /> :
                                        <Minus className="h-3 w-3 mr-1" />}
                                {metric.trend === 'up' ? 'Up' : metric.trend === 'down' ? 'Down' : 'Stable'}
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
});
