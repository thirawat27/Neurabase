import { memo } from 'react';
import { parseGenerativeResponse, type GenerativeUIData } from '@/lib/toolCalling';
import { Timeline } from './Timeline';
import { ComparisonTable } from './ComparisonTable';
import { MermaidDiagram } from './MermaidDiagram';
import { Calendar } from './Calendar';

import { StepPlan } from './StepPlan';
import { AnalysisCard } from './AnalysisCard';

interface GenerativeMessageProps {
    content: string;
    isStreaming?: boolean;
}

const renderGenerativeUI = (data: GenerativeUIData) => {
    switch (data.type) {
        case 'timeline':
            return <Timeline data={data} />;
        case 'comparison_table':
            return <ComparisonTable data={data} />;
        case 'mermaid':
            return <MermaidDiagram data={data} />;
        case 'calendar':
            return <Calendar data={data} />;
        case 'step_plan':
            return <StepPlan data={data} />;
        case 'analysis_card':
            return <AnalysisCard data={data} />;
        default:
            return null;
    }
};

export const GenerativeMessage = memo(function GenerativeMessage({ content, isStreaming }: GenerativeMessageProps) {
    const { text, generativeUI } = parseGenerativeResponse(content);

    return (
        <div className="generative-message space-y-4">
            {/* Render text content */}
            {(text || isStreaming) && (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                    {!text && isStreaming && (
                        <p className="mb-2 last:mb-0 whitespace-pre-wrap">
                            <span className="inline-block w-1.5 h-4 bg-current animate-pulse translate-y-[2px]" />
                        </p>
                    )}
                    {text && text.split('\n').map((line, i, arr) => (
                        <p key={i} className="mb-2 last:mb-0 whitespace-pre-wrap">
                            {line || (i === arr.length - 1 && !isStreaming ? '' : '\u00A0')}
                            {isStreaming && i === arr.length - 1 && (
                                <span className="inline-block w-1.5 h-4 ml-0.5 bg-current animate-pulse translate-y-[2px]" />
                            )}
                        </p>
                    ))}
                </div>
            )}

            {/* Render generative UI component */}
            {generativeUI && renderGenerativeUI(generativeUI)}
        </div>
    );
});
