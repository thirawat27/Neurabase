import { memo, useState } from 'react';
import type { ComparisonTableData } from '@/lib/toolCalling';
import { LayoutGrid, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ComparisonTableProps {
    data: ComparisonTableData;
}

export const ComparisonTable = memo(function ComparisonTable({ data }: ComparisonTableProps) {
    const [copied, setCopied] = useState(false);

    const copyAsMarkdown = () => {
        // Generate markdown table
        const headers = data.columns.map(c => c.header).join(' | ');
        const separator = data.columns.map(() => '---').join(' | ');

        const markdown = `| ${headers} |\n| ${separator} |\n${data.rows.map(row =>
            '| ' + data.columns.map(c => row[c.key] || '').join(' | ') + ' |'
        ).join('\n')}`;

        navigator.clipboard.writeText(markdown);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-4 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <LayoutGrid className="h-5 w-5 text-primary" />
                    {data.title}
                </h3>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyAsMarkdown}
                    className="h-8 gap-1.5"
                >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    Copy
                </Button>
            </div>

            <div className="overflow-x-auto p-0">
                <table className="w-full caption-bottom text-sm text-left">
                    <thead className="[&_tr]:border-b">
                        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted bg-muted/50">
                            {data.columns.map((column) => (
                                <th key={column.key} className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                                    {column.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="[&_tr:last-child]:border-0">
                        {data.rows.map((row, rowIndex) => (
                            <tr key={rowIndex} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                {data.columns.map((column) => (
                                    <td key={column.key} className="p-4 align-middle [&:has([role=checkbox])]:pr-0 text-foreground">
                                        {row[column.key] || '-'}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
});
