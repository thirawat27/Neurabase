"use client";

import { memo } from 'react';
import { type StepPlanData } from '@/lib/toolCalling';
import { CheckCircle2, Circle, Clock, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export const StepPlan = memo(function StepPlan({ data }: { data: StepPlanData }) {
    return (
        <div className="my-4 rounded-xl border bg-card p-4 shadow-sm animate-in zoom-in-95 duration-300">
            <h3 className="mb-4 font-semibold flex items-center gap-2">
                <span className="h-6 w-1 rounded-full bg-primary" />
                {data.title}
            </h3>
            <div className="space-y-0 relative">
                <div className="absolute left-[15px] top-3 bottom-3 w-px bg-border -z-10" />
                {data.steps.map((step, index) => (
                    <div key={step.id} className="flex gap-4 group">
                        <div className="flex-shrink-0 relative">
                            <div className={cn(
                                "flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background transition-colors",
                                step.status === 'completed' ? "border-green-500 bg-green-500/10 text-green-500" :
                                    step.status === 'in_progress' ? "border-blue-500 bg-blue-500/10 text-blue-500 animate-pulse" :
                                        "border-muted text-muted-foreground"
                            )}>
                                {step.status === 'completed' ? <CheckCircle2 className="h-4 w-4" /> :
                                    step.status === 'in_progress' ? <Clock className="h-4 w-4 animate-spin-slow" /> :
                                        <Circle className="h-4 w-4" />}
                            </div>
                        </div>
                        <div className="flex-1 pb-6">
                            <div className="flex items-center gap-2">
                                <span className={cn(
                                    "font-medium bg-background px-2 -ml-2 rounded-md",
                                    step.status === 'completed' ? "text-foreground" :
                                        step.status === 'in_progress' ? "text-blue-500" :
                                            "text-muted-foreground"
                                )}>
                                    {step.title}
                                </span>
                            </div>
                            {step.description && (
                                <p className="mt-1 text-sm text-muted-foreground bg-muted/30 p-2 rounded-lg inline-block">
                                    {step.description}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
});
