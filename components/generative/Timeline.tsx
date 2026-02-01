import { memo } from 'react';
import type { TimelineData } from '@/lib/toolCalling';
import { Clock } from 'lucide-react';

interface TimelineProps {
    data: TimelineData;
}

export const Timeline = memo(function Timeline({ data }: TimelineProps) {
    return (
        <div className="my-4 rounded-xl border border-border bg-card p-4 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <Clock className="h-5 w-5 text-primary" />
                {data.title}
            </h3>

            <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-3 top-2 h-[calc(100%-16px)] w-0.5 bg-border" />

                <div className="space-y-4">
                    {data.items.map((item, index) => (
                        <div
                            key={index}
                            className="relative flex gap-4 pl-8"
                        >
                            {/* Dot */}
                            <div className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-primary bg-background" />

                            <div className="flex-1 rounded-lg bg-muted/50 p-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-primary">{item.time}</span>
                                    <span className="text-sm font-semibold text-foreground">{item.title}</span>
                                </div>
                                {item.description && (
                                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
});
