import { memo, useEffect, useRef, useState } from 'react';
import type { MermaidDiagramData } from '@/lib/toolCalling';
import { GitBranch, Copy, Check, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MermaidDiagramProps {
    data: MermaidDiagramData;
}

export const MermaidDiagram = memo(function MermaidDiagram({ data }: MermaidDiagramProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [copied, setCopied] = useState(false);
    const [scale, setScale] = useState(1);
    const [rendered, setRendered] = useState(false);

    useEffect(() => {
        const renderDiagram = async () => {
            if (!containerRef.current) return;

            try {
                const mermaid = await import('mermaid');

                mermaid.default.initialize({
                    startOnLoad: false,
                    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
                    securityLevel: 'loose',
                    fontFamily: 'var(--font-sans)',
                });

                const { svg } = await mermaid.default.render(
                    `mermaid-${Date.now()}`,
                    data.code
                );

                if (containerRef.current) {
                    containerRef.current.innerHTML = svg;
                    setRendered(true);
                }
            } catch (error) {
                console.error('Failed to render mermaid diagram:', error);
                if (containerRef.current) {
                    containerRef.current.innerHTML = `<pre class="text-destructive text-sm">${data.code}</pre>`;
                }
            }
        };

        renderDiagram();
    }, [data.code]);

    const copyCode = () => {
        navigator.clipboard.writeText(data.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-4 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <GitBranch className="h-5 w-5 text-primary" />
                    {data.title}
                </h3>
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setScale(s => Math.max(0.5, s - 0.25))}
                        className="h-8 w-8 p-0"
                    >
                        <ZoomOut className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setScale(s => Math.min(2, s + 0.25))}
                        className="h-8 w-8 p-0"
                    >
                        <ZoomIn className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyCode}
                        className="h-8 gap-1.5"
                    >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        Copy
                    </Button>
                </div>
            </div>

            <div className="overflow-auto p-4 bg-muted/30">
                <div
                    ref={containerRef}
                    className="flex items-center justify-center min-h-[200px] transition-transform duration-200"
                    style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
                >
                    {!rendered && (
                        <div className="text-muted-foreground text-sm">Loading diagram...</div>
                    )}
                </div>
            </div>
        </div>
    );
});
