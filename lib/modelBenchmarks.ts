import { getSetting, setSetting } from './db';

export interface ModelBenchmark {
    modelId: string;
    tokensPerSecond: number;
    latencyMs: number;
    totalTokens: number;
    generationTimeMs: number;
    timestamp: number;
}

export interface AggregatedBenchmark {
    modelId: string;
    avgTokensPerSecond: number;
    avgLatencyMs: number;
    totalRuns: number;
    lastUsed: number;
}

const BENCHMARKS_KEY = 'model_benchmarks';
const MAX_BENCHMARKS_PER_MODEL = 10;

// Get all stored benchmarks
export async function getAllBenchmarks(): Promise<ModelBenchmark[]> {
    const value = await getSetting(BENCHMARKS_KEY);
    if (!value) return [];
    try {
        return JSON.parse(value);
    } catch {
        return [];
    }
}

// Add a new benchmark result
export async function addBenchmark(benchmark: ModelBenchmark): Promise<void> {
    const benchmarks = await getAllBenchmarks();

    // Add new benchmark
    benchmarks.push(benchmark);

    // Keep only last N benchmarks per model
    const modelBenchmarks: Record<string, ModelBenchmark[]> = {};
    benchmarks.forEach(b => {
        if (!modelBenchmarks[b.modelId]) {
            modelBenchmarks[b.modelId] = [];
        }
        modelBenchmarks[b.modelId].push(b);
    });

    // Trim to max per model
    const trimmed: ModelBenchmark[] = [];
    Object.values(modelBenchmarks).forEach(arr => {
        const sorted = arr.sort((a, b) => b.timestamp - a.timestamp);
        trimmed.push(...sorted.slice(0, MAX_BENCHMARKS_PER_MODEL));
    });

    await setSetting(BENCHMARKS_KEY, JSON.stringify(trimmed));
}

// Get benchmarks for a specific model
export async function getModelBenchmarks(modelId: string): Promise<ModelBenchmark[]> {
    const all = await getAllBenchmarks();
    return all
        .filter(b => b.modelId === modelId)
        .sort((a, b) => b.timestamp - a.timestamp);
}

// Get aggregated benchmarks for all models
export async function getAggregatedBenchmarks(): Promise<AggregatedBenchmark[]> {
    const all = await getAllBenchmarks();

    const modelStats: Record<string, { tps: number[]; latency: number[]; lastUsed: number }> = {};

    all.forEach(b => {
        if (!modelStats[b.modelId]) {
            modelStats[b.modelId] = { tps: [], latency: [], lastUsed: 0 };
        }
        modelStats[b.modelId].tps.push(b.tokensPerSecond);
        modelStats[b.modelId].latency.push(b.latencyMs);
        if (b.timestamp > modelStats[b.modelId].lastUsed) {
            modelStats[b.modelId].lastUsed = b.timestamp;
        }
    });

    return Object.entries(modelStats).map(([modelId, stats]) => ({
        modelId,
        avgTokensPerSecond: stats.tps.reduce((a, b) => a + b, 0) / stats.tps.length,
        avgLatencyMs: stats.latency.reduce((a, b) => a + b, 0) / stats.latency.length,
        totalRuns: stats.tps.length,
        lastUsed: stats.lastUsed,
    }));
}

// Clear all benchmarks
export async function clearBenchmarks(): Promise<void> {
    await setSetting(BENCHMARKS_KEY, JSON.stringify([]));
}

// Clear benchmarks for a specific model
export async function clearModelBenchmarks(modelId: string): Promise<void> {
    const all = await getAllBenchmarks();
    const filtered = all.filter(b => b.modelId !== modelId);
    await setSetting(BENCHMARKS_KEY, JSON.stringify(filtered));
}

// Utility to calculate benchmark from generation
export function calculateBenchmark(
    modelId: string,
    startTime: number,
    firstTokenTime: number | null,
    endTime: number,
    totalTokens: number
): ModelBenchmark {
    const generationTimeMs = endTime - startTime;
    const latencyMs = firstTokenTime ? firstTokenTime - startTime : 0;
    const tokensPerSecond = totalTokens / (generationTimeMs / 1000);

    return {
        modelId,
        tokensPerSecond: Math.round(tokensPerSecond * 10) / 10,
        latencyMs: Math.round(latencyMs),
        totalTokens,
        generationTimeMs: Math.round(generationTimeMs),
        timestamp: Date.now(),
    };
}
