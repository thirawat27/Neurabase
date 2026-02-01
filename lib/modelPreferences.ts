import { getSetting, setSetting } from './db';

const FAVORITES_KEY = 'favorite_models';
const RECENT_KEY = 'recent_models';
const MAX_RECENT = 5;

// Get favorite models
export async function getFavoriteModels(): Promise<string[]> {
    const value = await getSetting(FAVORITES_KEY);
    if (!value) return [];
    try {
        return JSON.parse(value);
    } catch {
        return [];
    }
}

// Add model to favorites
export async function addFavoriteModel(modelId: string): Promise<void> {
    const favorites = await getFavoriteModels();
    if (!favorites.includes(modelId)) {
        favorites.push(modelId);
        await setSetting(FAVORITES_KEY, JSON.stringify(favorites));
    }
}

// Remove model from favorites
export async function removeFavoriteModel(modelId: string): Promise<void> {
    const favorites = await getFavoriteModels();
    const updated = favorites.filter(id => id !== modelId);
    await setSetting(FAVORITES_KEY, JSON.stringify(updated));
}

// Toggle favorite status
export async function toggleFavoriteModel(modelId: string): Promise<boolean> {
    const favorites = await getFavoriteModels();
    if (favorites.includes(modelId)) {
        await removeFavoriteModel(modelId);
        return false;
    } else {
        await addFavoriteModel(modelId);
        return true;
    }
}

// Check if model is favorite
export async function isModelFavorite(modelId: string): Promise<boolean> {
    const favorites = await getFavoriteModels();
    return favorites.includes(modelId);
}

// Get recently used models
export async function getRecentModels(): Promise<string[]> {
    const value = await getSetting(RECENT_KEY);
    if (!value) return [];
    try {
        return JSON.parse(value);
    } catch {
        return [];
    }
}

// Add model to recent list (moves to front if exists)
export async function addRecentModel(modelId: string): Promise<void> {
    const recent = await getRecentModels();
    const updated = [modelId, ...recent.filter(id => id !== modelId)].slice(0, MAX_RECENT);
    await setSetting(RECENT_KEY, JSON.stringify(updated));
}

// Clear all recent models
export async function clearRecentModels(): Promise<void> {
    await setSetting(RECENT_KEY, JSON.stringify([]));
}
