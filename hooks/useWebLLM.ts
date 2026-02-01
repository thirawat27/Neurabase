import { useState, useCallback, useRef, useEffect } from 'react';
import * as webllm from '@mlc-ai/web-llm';
import { addBenchmark, calculateBenchmark, type ModelBenchmark } from '@/lib/modelBenchmarks';

export type ModelStatus = 'idle' | 'loading' | 'ready' | 'error';
export type ModelCategory = 'lightweight' | 'balanced' | 'powerful' | 'specialized' | 'coding';

export interface ModelProgress {
    progress: number;
    text: string;
    stage: 'downloading' | 'initializing' | 'ready' | 'error';
}

export interface AvailableModel {
    id: string;
    name: string;
    size: string;
    category: ModelCategory;
    description: string;
    recommended?: boolean;
    ramRequired?: string;
    speedRating?: number; // 1-5
    qualityRating?: number; // 1-5
    languages?: string[];
    bestFor?: string;
}

// Extended model library with 25+ models and categories
const AVAILABLE_MODELS: AvailableModel[] = [
    // ========== LIGHTWEIGHT (< 1GB) ==========
    {
        id: 'SmolLM2-135M-Instruct-q4f16_1-MLC',
        name: 'SmolLM2 135M',
        size: '~100MB',
        category: 'lightweight',
        description: 'Tiny & ultra-fast',
        ramRequired: '1GB',
        speedRating: 5,
        qualityRating: 1,
        languages: ['English'],
        bestFor: 'Quick responses, simple tasks',
    },
    {
        id: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
        name: 'SmolLM2 360M',
        size: '~250MB',
        category: 'lightweight',
        description: 'Ultra-fast for simple tasks',
        ramRequired: '2GB',
        speedRating: 5,
        qualityRating: 2,
        languages: ['English'],
        bestFor: 'Simple Q&A, summaries',
    },
    {
        id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
        name: 'Qwen 0.5B',
        size: '~350MB',
        category: 'lightweight',
        description: 'Tiny multilingual model',
        ramRequired: '2GB',
        speedRating: 5,
        qualityRating: 2,
        languages: ['English', 'Chinese', 'Japanese'],
        bestFor: 'Multilingual simple tasks',
    },
    {
        id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
        name: 'Llama 3.2 1B',
        size: '~700MB',
        category: 'lightweight',
        description: 'Fast & lightweight general use',
        recommended: true,
        ramRequired: '3GB',
        speedRating: 4,
        qualityRating: 3,
        languages: ['English'],
        bestFor: 'General chat, fast responses',
    },
    {
        id: 'TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC',
        name: 'TinyLlama 1.1B',
        size: '~700MB',
        category: 'lightweight',
        description: 'Optimized for chat',
        ramRequired: '3GB',
        speedRating: 4,
        qualityRating: 2,
        languages: ['English'],
        bestFor: 'Casual conversation',
    },

    // ========== BALANCED (1-2GB) ==========
    {
        id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
        name: 'Qwen 2.5 1.5B',
        size: '~900MB',
        category: 'balanced',
        description: 'Great multilingual support',
        ramRequired: '4GB',
        speedRating: 4,
        qualityRating: 3,
        languages: ['English', 'Chinese', 'Japanese', 'Korean'],
        bestFor: 'Multilingual tasks',
    },
    {
        id: 'stablelm-2-zephyr-1_6b-q4f16_1-MLC',
        name: 'StableLM 1.6B',
        size: '~1GB',
        category: 'balanced',
        description: 'Creative writing focus',
        ramRequired: '4GB',
        speedRating: 4,
        qualityRating: 3,
        languages: ['English'],
        bestFor: 'Creative writing, stories',
    },
    {
        id: 'gemma-2-2b-it-q4f16_1-MLC',
        name: 'Gemma 2 2B',
        size: '~1.3GB',
        category: 'balanced',
        description: "Google's efficient model",
        recommended: true,
        ramRequired: '4GB',
        speedRating: 4,
        qualityRating: 4,
        languages: ['English'],
        bestFor: 'Best balance of speed & quality',
    },
    {
        id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC',
        name: 'Llama 3.2 3B',
        size: '~1.8GB',
        category: 'balanced',
        description: 'Balanced quality & speed',
        ramRequired: '6GB',
        speedRating: 3,
        qualityRating: 4,
        languages: ['English'],
        bestFor: 'General purpose assistant',
    },
    {
        id: 'Phi-3-mini-4k-instruct-q4f16_1-MLC',
        name: 'Phi 3 Mini 4K',
        size: '~2GB',
        category: 'balanced',
        description: 'Microsoft reasoning model',
        ramRequired: '6GB',
        speedRating: 3,
        qualityRating: 4,
        languages: ['English'],
        bestFor: 'Reasoning & analysis',
    },
    {
        id: 'RedPajama-INCITE-Chat-3B-v1-q4f16_1-MLC',
        name: 'RedPajama 3B',
        size: '~1.8GB',
        category: 'balanced',
        description: 'Open source alternative',
        ramRequired: '6GB',
        speedRating: 3,
        qualityRating: 3,
        languages: ['English'],
        bestFor: 'General chat',
    },

    // ========== POWERFUL (2-5GB) ==========
    {
        id: 'Phi-3.5-mini-instruct-q4f16_1-MLC',
        name: 'Phi 3.5 Mini',
        size: '~2.2GB',
        category: 'powerful',
        description: 'Strong reasoning abilities',
        recommended: true,
        ramRequired: '6GB',
        speedRating: 3,
        qualityRating: 4,
        languages: ['English'],
        bestFor: 'Complex reasoning tasks',
    },
    {
        id: 'Qwen2.5-3B-Instruct-q4f16_1-MLC',
        name: 'Qwen 2.5 3B',
        size: '~2GB',
        category: 'powerful',
        description: 'Advanced multilingual AI',
        ramRequired: '6GB',
        speedRating: 3,
        qualityRating: 4,
        languages: ['English', 'Chinese', 'Japanese', 'Korean', 'Thai'],
        bestFor: 'Multilingual high-quality',
    },
    {
        id: 'Qwen2.5-7B-Instruct-q4f16_1-MLC',
        name: 'Qwen 2.5 7B',
        size: '~4.5GB',
        category: 'powerful',
        description: 'Best Qwen quality output',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English', 'Chinese', 'Japanese', 'Korean', 'Thai'],
        bestFor: 'Highest quality multilingual',
    },
    {
        id: 'Mistral-7B-Instruct-v0.3-q4f16_1-MLC',
        name: 'Mistral 7B',
        size: '~4GB',
        category: 'powerful',
        description: 'High-quality outputs',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English', 'French', 'German', 'Spanish'],
        bestFor: 'High-quality text generation',
    },
    {
        id: 'Llama-3.1-8B-Instruct-q4f16_1-MLC',
        name: 'Llama 3.1 8B',
        size: '~4.5GB',
        category: 'powerful',
        description: "Meta's latest model",
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English'],
        bestFor: 'Best overall quality',
    },

    // ========== SPECIALIZED ==========
    {
        id: 'Hermes-2-Pro-Llama-3-8B-q4f16_1-MLC',
        name: 'Hermes 2 Pro 8B',
        size: '~4.5GB',
        category: 'specialized',
        description: 'Tool calling & function use',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 4,
        languages: ['English'],
        bestFor: 'Function calling, agents',
    },
    {
        id: 'Hermes-3-Llama-3.1-8B-q4f16_1-MLC',
        name: 'Hermes 3 8B',
        size: '~4.5GB',
        category: 'specialized',
        description: 'Advanced tool use & agents',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English'],
        bestFor: 'Complex agents, tool use',
    },
    {
        id: 'DeepSeek-R1-Distill-Llama-8B-q4f16_1-MLC',
        name: 'DeepSeek R1 8B',
        size: '~4.5GB',
        category: 'specialized',
        description: 'Deep reasoning & analysis',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English', 'Chinese'],
        bestFor: 'Step-by-step reasoning',
    },
    {
        id: 'DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC',
        name: 'DeepSeek Qwen 7B',
        size: '~4GB',
        category: 'specialized',
        description: 'Reasoning + multilingual',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English', 'Chinese', 'Japanese'],
        bestFor: 'Multilingual reasoning',
    },
    {
        id: 'WizardMath-7B-V1.1-q4f16_1-MLC',
        name: 'WizardMath 7B',
        size: '~4GB',
        category: 'specialized',
        description: 'Math problem solving',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English'],
        bestFor: 'Math, calculations',
    },
    {
        id: 'NeuralHermes-2.5-Mistral-7B-q4f16_1-MLC',
        name: 'NeuralHermes 7B',
        size: '~4GB',
        category: 'specialized',
        description: 'Creative & roleplay',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 4,
        languages: ['English'],
        bestFor: 'Roleplay, creative writing',
    },

    // ========== CODING ==========
    {
        id: 'Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC',
        name: 'Qwen Coder 1.5B',
        size: '~900MB',
        category: 'coding',
        description: 'Lightweight code assistant',
        recommended: true,
        ramRequired: '4GB',
        speedRating: 4,
        qualityRating: 3,
        languages: ['English'],
        bestFor: 'Quick code help',
    },
    {
        id: 'Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC',
        name: 'Qwen Coder 7B',
        size: '~4.5GB',
        category: 'coding',
        description: 'Advanced code generation',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English'],
        bestFor: 'Complex code generation',
    },
    {
        id: 'starcoder2-7b-q4f16_1-MLC',
        name: 'StarCoder2 7B',
        size: '~4GB',
        category: 'coding',
        description: 'Code completion specialist',
        ramRequired: '8GB',
        speedRating: 2,
        qualityRating: 5,
        languages: ['English'],
        bestFor: 'Code completion, refactoring',
    },
];

export function getAvailableModels(): AvailableModel[] {
    return [...AVAILABLE_MODELS];
}

export function getModelsByCategory(category: ModelCategory): AvailableModel[] {
    return AVAILABLE_MODELS.filter(m => m.category === category);
}

export function getModelById(id: string): AvailableModel | undefined {
    return AVAILABLE_MODELS.find(m => m.id === id);
}

export function getRecommendedModels(): AvailableModel[] {
    return AVAILABLE_MODELS.filter(m => m.recommended);
}

export const MODEL_CATEGORIES: { key: ModelCategory; label: string; icon: string; description: string }[] = [
    { key: 'lightweight', label: 'Lightweight', icon: '⚡', description: 'Quick start, low RAM' },
    { key: 'balanced', label: 'Balanced', icon: '⭐', description: 'Best for most users' },
    { key: 'powerful', label: 'Powerful', icon: '🚀', description: 'Highest quality' },
    { key: 'specialized', label: 'Specialized', icon: '🎯', description: 'Task-specific' },
    { key: 'coding', label: 'Coding', icon: '💻', description: 'Code & programming' },
];

export interface UseWebLLMReturn {
    status: ModelStatus;
    progress: ModelProgress;
    selectedModel: string | null;
    loadModel: (modelId: string) => Promise<void>;
    unloadModel: () => void;
    generate: (
        messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
        onChunk?: (chunk: string) => void
    ) => Promise<string>;
    isGenerating: boolean;
    stopGeneration: () => void;
    error: string | null;
    lastBenchmark: ModelBenchmark | null;
}

export function useWebLLM(): UseWebLLMReturn {
    const [status, setStatus] = useState<ModelStatus>('idle');
    const [progress, setProgress] = useState<ModelProgress>({
        progress: 0,
        text: '',
        stage: 'downloading'
    });
    const [selectedModel, setSelectedModel] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastBenchmark, setLastBenchmark] = useState<ModelBenchmark | null>(null);

    const engineRef = useRef<webllm.MLCEngine | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (engineRef.current) {
                engineRef.current.unload();
            }
        };
    }, []);

    const loadModel = useCallback(async (modelId: string) => {
        try {
            setStatus('loading');
            setError(null);
            setProgress({ progress: 0, text: 'Initializing...', stage: 'downloading' });

            // Unload previous model if exists
            if (engineRef.current) {
                await engineRef.current.unload();
            }

            // Create new engine
            const engine = new webllm.MLCEngine();

            // Set progress callback
            engine.setInitProgressCallback((report) => {
                const stage = report.progress < 0.9 ? 'downloading' : 'initializing';
                setProgress({
                    progress: report.progress * 100,
                    text: report.text,
                    stage,
                });
            });

            // Load the model
            await engine.reload(modelId);

            engineRef.current = engine;
            setSelectedModel(modelId);
            setStatus('ready');
            setProgress({ progress: 100, text: 'Model loaded!', stage: 'ready' });
        } catch (err) {
            console.error('Failed to load model:', err);
            setError(err instanceof Error ? err.message : 'Failed to load model');
            setStatus('error');
            setProgress({ progress: 0, text: 'Error loading model', stage: 'error' });
        }
    }, []);

    const unloadModel = useCallback(() => {
        if (engineRef.current) {
            engineRef.current.unload();
            engineRef.current = null;
        }
        setSelectedModel(null);
        setStatus('idle');
        setProgress({ progress: 0, text: '', stage: 'downloading' });
    }, []);

    const generate = useCallback(
        async (
            messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
            onChunk?: (chunk: string) => void
        ): Promise<string> => {
            if (!engineRef.current || status !== 'ready' || !selectedModel) {
                throw new Error('Model not loaded');
            }

            setIsGenerating(true);
            abortControllerRef.current = new AbortController();

            const startTime = performance.now();
            let firstTokenTime: number | null = null;
            let tokenCount = 0;

            try {
                let fullResponse = '';

                const asyncGenerator = await engineRef.current.chat.completions.create({
                    messages: messages.map((m) => ({
                        role: m.role,
                        content: m.content,
                    })),
                    stream: true,
                    temperature: 0.7,
                    max_tokens: 2048,
                });

                for await (const chunk of asyncGenerator) {
                    if (abortControllerRef.current?.signal.aborted) {
                        break;
                    }

                    const content = chunk.choices[0]?.delta?.content || '';
                    if (content) {
                        if (firstTokenTime === null) {
                            firstTokenTime = performance.now();
                        }
                        tokenCount++;
                        fullResponse += content;
                        onChunk?.(content);
                    }
                }

                const endTime = performance.now();

                // Calculate and store benchmark
                const benchmark = calculateBenchmark(
                    selectedModel,
                    startTime,
                    firstTokenTime,
                    endTime,
                    tokenCount
                );
                setLastBenchmark(benchmark);
                await addBenchmark(benchmark);

                return fullResponse;
            } finally {
                setIsGenerating(false);
                abortControllerRef.current = null;
            }
        },
        [status, selectedModel]
    );

    const stopGeneration = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        setIsGenerating(false);
    }, []);

    return {
        status,
        progress,
        selectedModel,
        loadModel,
        unloadModel,
        generate,
        isGenerating,
        stopGeneration,
        error,
        lastBenchmark,
    };
}
