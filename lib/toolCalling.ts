// Tool Calling System for Generative UI

export interface TimelineItem {
    time: string;
    title: string;
    description?: string;
    icon?: string;
}

export interface TimelineData {
    type: 'timeline';
    title: string;
    items: TimelineItem[];
}

export interface TableColumn {
    key: string;
    header: string;
}

export interface ComparisonTableData {
    type: 'comparison_table';
    title: string;
    columns: TableColumn[];
    rows: Record<string, string>[];
}

export interface MermaidDiagramData {
    type: 'mermaid';
    title: string;
    code: string;
}

export interface CalendarEvent {
    date: string;
    title: string;
    color?: string;
}

export interface CalendarData {
    type: 'calendar';
    title: string;
    events: CalendarEvent[];
}

// New Agent Tools
export interface Step {
    id: number;
    title: string;
    description?: string;
    status: 'pending' | 'in_progress' | 'completed';
}

export interface StepPlanData {
    type: 'step_plan';
    title: string;
    steps: Step[];
}

export interface AnalysisMetric {
    label: string;
    value: string;
    trend?: 'up' | 'down' | 'neutral';
    color?: string;
}

export interface AnalysisCardData {
    type: 'analysis_card';
    title: string;
    metrics: AnalysisMetric[];
}

export type GenerativeUIData = TimelineData | ComparisonTableData | MermaidDiagramData | CalendarData | StepPlanData | AnalysisCardData;

export interface ParsedResponse {
    text: string;
    generativeUI?: GenerativeUIData;
}

// Tool definitions for the AI
export const TOOL_DEFINITIONS = `
You are an AI assistant that prioritizes natural, conversational responses. You can generate interactive UI components by outputting JSON in a specific format, but ONLY use these tools if the user explicitly asks for a structured view or if the data is complex enough to warrant a visual representation.

1. **Analysis Card** - For summarizing key metrics or quick stats:
\`\`\`json
{"type":"analysis_card","title":"System Status","metrics":[{"label":"Memory","value":"85%","trend":"up"}]}
\`\`\`

2. **Timeline** - For schedules or chronological events:
\`\`\`json
{"type":"timeline","title":"History","items":[{"time":"2023","title":"Event"}]}
\`\`\`

3. **Comparison Table** - For comparing options:
\`\`\`json
{"type":"comparison_table","title":"Options","columns":[{"key":"opt","header":"Option"}],"rows":[{"opt":"A"}]}
\`\`\`

4. **Mermaid Diagram** - For flowcharts/diagrams:
\`\`\`json
{"type":"mermaid","title":"Flow","code":"graph TD\\nA-->B"}
\`\`\`

5. **Step Plan** - ONLY use this for complex, multi-step procedures where tracking progress is essential:
\`\`\`json
{"type":"step_plan","title":"Execution Plan","steps":[{"id":1,"title":"Analyze Request","status":"completed","description":"Understanding requirements"},{"id":2,"title":"Search Knowledge","status":"in_progress"}]}
\`\`\`

IMPORTANT: Prioritize natural, conversational text. Only use these tools if the user explicitly asks for a structured view or if the data is complex enough to warrant a visual representation. Do NOT use Step Plan for simple questions.
`;

// Parse AI response to extract generative UI data
export function parseGenerativeResponse(content: string): ParsedResponse {
    // Look for JSON blocks in the response
    const jsonBlockRegex = /```json\s*([\s\S]*?)```/g;
    const matches = [...content.matchAll(jsonBlockRegex)];

    let generativeUI: GenerativeUIData | undefined;
    let cleanText = content;

    for (const match of matches) {
        try {
            const jsonStr = match[1].trim();
            const parsed = JSON.parse(jsonStr);

            // Check if it's a valid generative UI type
            const validTypes = ['timeline', 'comparison_table', 'mermaid', 'calendar', 'step_plan', 'analysis_card'];
            if (parsed.type && validTypes.includes(parsed.type)) {
                generativeUI = parsed as GenerativeUIData;
                // Remove the JSON block from the text
                cleanText = cleanText.replace(match[0], '').trim();
                break; // Only take the first valid UI component
            }
        } catch (e) {
            // Not valid JSON, continue
        }
    }

    // Also try to find inline JSON (not in code blocks)
    if (!generativeUI) {
        const inlineJsonRegex = /\{[\s\S]*?"type"\s*:\s*"(timeline|comparison_table|mermaid|calendar|step_plan|analysis_card)"[\s\S]*?\}/g;
        const inlineMatches = [...content.matchAll(inlineJsonRegex)];

        for (const match of inlineMatches) {
            try {
                // Find the complete JSON object
                const startIndex = match.index!;
                let braceCount = 0;
                let endIndex = startIndex;

                for (let i = startIndex; i < content.length; i++) {
                    if (content[i] === '{') braceCount++;
                    if (content[i] === '}') braceCount--;
                    if (braceCount === 0) {
                        endIndex = i + 1;
                        break;
                    }
                }

                const jsonStr = content.slice(startIndex, endIndex);
                const parsed = JSON.parse(jsonStr);

                const validTypes = ['timeline', 'comparison_table', 'mermaid', 'calendar', 'step_plan', 'analysis_card'];
                if (parsed.type && validTypes.includes(parsed.type)) {
                    generativeUI = parsed as GenerativeUIData;
                    cleanText = content.slice(0, startIndex) + content.slice(endIndex);
                    cleanText = cleanText.trim();
                    break;
                }
            } catch (e) {
                // Not valid JSON, continue
            }
        }
    }

    return {
        text: cleanText,
        generativeUI,
    };
}

// Get enhanced system prompt with tool definitions
export function getEnhancedSystemPrompt(basePrompt: string): string {
    return `${basePrompt}

${TOOL_DEFINITIONS}`;
}
