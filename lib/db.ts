import Dexie, { type Table } from 'dexie';

// Types for our database
export interface Conversation {
    id?: number;
    title: string;
    createdAt: Date;
    updatedAt: Date;
    modelId: string;
}

export interface ChatMessage {
    id?: number;
    conversationId: number;
    role: 'user' | 'assistant' | 'system';
    content: string;
    createdAt: Date;
}

export interface Document {
    id?: number;
    name: string;
    type: 'pdf' | 'text' | 'markdown' | 'audio';
    content: string;
    embedding?: number[];
    createdAt: Date;
    size: number;
}

export interface AppSettings {
    id?: number;
    key: string;
    value: string;
}

// Define the database
class LocalAIDatabase extends Dexie {
    conversations!: Table<Conversation>;
    messages!: Table<ChatMessage>;
    documents!: Table<Document>;
    settings!: Table<AppSettings>;

    constructor() {
        super('LocalAIWorkspace');

        this.version(1).stores({
            conversations: '++id, title, createdAt, updatedAt, modelId',
            messages: '++id, conversationId, role, createdAt',
            documents: '++id, name, type, createdAt',
            settings: '++id, &key',
        });
    }
}

export const db = new LocalAIDatabase();

// Helper functions for conversations
export async function createConversation(modelId: string, title?: string): Promise<number> {
    const now = new Date();
    return db.conversations.add({
        title: title || 'New Chat',
        createdAt: now,
        updatedAt: now,
        modelId,
    });
}

export async function getConversations(): Promise<Conversation[]> {
    return db.conversations.orderBy('updatedAt').reverse().toArray();
}

export async function getConversation(id: number): Promise<Conversation | undefined> {
    return db.conversations.get(id);
}

export async function updateConversationTitle(id: number, title: string): Promise<void> {
    await db.conversations.update(id, { title, updatedAt: new Date() });
}

export async function deleteConversation(id: number): Promise<void> {
    await db.transaction('rw', [db.conversations, db.messages], async () => {
        await db.messages.where('conversationId').equals(id).delete();
        await db.conversations.delete(id);
    });
}

// Helper functions for messages
export async function addMessage(
    conversationId: number,
    role: 'user' | 'assistant' | 'system',
    content: string
): Promise<number> {
    // Update conversation's updatedAt
    await db.conversations.update(conversationId, { updatedAt: new Date() });

    return db.messages.add({
        conversationId,
        role,
        content,
        createdAt: new Date(),
    });
}

export async function getMessages(conversationId: number): Promise<ChatMessage[]> {
    return db.messages
        .where('conversationId')
        .equals(conversationId)
        .sortBy('createdAt');
}

export async function updateMessage(id: number, content: string): Promise<void> {
    await db.messages.update(id, { content });
}

// Helper functions for settings
export async function getSetting(key: string): Promise<string | undefined> {
    const setting = await db.settings.where('key').equals(key).first();
    return setting?.value;
}

export async function setSetting(key: string, value: string): Promise<void> {
    const existing = await db.settings.where('key').equals(key).first();
    if (existing) {
        await db.settings.update(existing.id!, { value });
    } else {
        await db.settings.add({ key, value });
    }
}

// Helper functions for documents
export async function addDocument(doc: Omit<Document, 'id' | 'createdAt'>): Promise<number> {
    return db.documents.add({
        ...doc,
        createdAt: new Date(),
    });
}

export async function getDocuments(): Promise<Document[]> {
    return db.documents.orderBy('createdAt').reverse().toArray();
}

export async function deleteDocument(id: number): Promise<void> {
    await db.documents.delete(id);
}

// Clear all data
export async function clearAllData(): Promise<void> {
    await db.transaction('rw', [db.conversations, db.messages, db.documents, db.settings], async () => {
        await db.conversations.clear();
        await db.messages.clear();
        await db.documents.clear();
        await db.settings.clear();
    });
}
