import { useState, useCallback, useEffect } from 'react';
import {
    createConversation,
    addMessage,
    getMessages,
    getConversations,
    updateConversationTitle,
    deleteConversation,
    type Conversation,
    type ChatMessage
} from '@/lib/db';
import { useWebLLM, type UseWebLLMReturn } from './useWebLLM';
import { getEnhancedSystemPrompt } from '@/lib/toolCalling';

export interface UseChatReturn extends UseWebLLMReturn {
    messages: ChatMessage[];
    conversations: Conversation[];
    currentConversationId: number | null;
    sendMessage: (content: string) => Promise<void>;
    createNewChat: () => Promise<void>;
    loadConversation: (id: number) => Promise<void>;
    deleteChat: (id: number) => Promise<void>;
    renameChat: (id: number, title: string) => Promise<void>;
    refreshConversations: () => Promise<void>;
    streamingContent: string;
}

export function useChat(): UseChatReturn {
    const webllm = useWebLLM();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);
    const [streamingContent, setStreamingContent] = useState('');

    // Load conversations on mount
    useEffect(() => {
        refreshConversations();
    }, []);

    const refreshConversations = useCallback(async () => {
        const convs = await getConversations();
        setConversations(convs);
    }, []);

    const createNewChat = useCallback(async () => {
        const modelId = webllm.selectedModel || 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
        const id = await createConversation(modelId);
        setCurrentConversationId(id);
        setMessages([]);
        await refreshConversations();
    }, [webllm.selectedModel, refreshConversations]);

    const loadConversation = useCallback(async (id: number) => {
        const msgs = await getMessages(id);
        setMessages(msgs);
        setCurrentConversationId(id);
    }, []);

    const deleteChat = useCallback(async (id: number) => {
        await deleteConversation(id);
        if (currentConversationId === id) {
            setCurrentConversationId(null);
            setMessages([]);
        }
        await refreshConversations();
    }, [currentConversationId, refreshConversations]);

    const renameChat = useCallback(async (id: number, title: string) => {
        await updateConversationTitle(id, title);
        await refreshConversations();
    }, [refreshConversations]);

    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim()) return;

        // Create conversation if needed
        let convId = currentConversationId;
        if (!convId) {
            const modelId = webllm.selectedModel || 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
            convId = await createConversation(modelId, content.slice(0, 50) + (content.length > 50 ? '...' : ''));
            setCurrentConversationId(convId);
            await refreshConversations();
        }

        // Add user message
        await addMessage(convId, 'user', content);
        const userMessage: ChatMessage = {
            conversationId: convId,
            role: 'user',
            content,
            createdAt: new Date(),
        };
        setMessages(prev => [...prev, userMessage]);

        // Generate response
        if (webllm.status !== 'ready') {
            // If model not loaded, add a placeholder message
            await addMessage(convId, 'assistant', '⚠️ Please load an AI model first to get responses.');
            setMessages(prev => [...prev, {
                conversationId: convId!,
                role: 'assistant',
                content: '⚠️ Please load an AI model first to get responses.',
                createdAt: new Date(),
            }]);
            return;
        }

        setStreamingContent('');

        try {
            // Get all messages for context
            const allMessages = [...messages, userMessage].map(m => ({
                role: m.role as 'user' | 'assistant' | 'system',
                content: m.content,
            }));

            // Add system message with tool calling capabilities
            const basePrompt = `You are a helpful AI assistant running locally in the user's browser. 
You prioritize user privacy - no data leaves their device. 
Be concise, helpful, and friendly. 
IMPORTANT: You must maintain a continuous conversation. Remember previous messages, user preferences, and the context of the discussion. Do not treat each message as a new task unless explicitly asked to switch topics.
If asked about your capabilities, mention that you can help with:
- Answering questions and having conversations
- Analyzing and summarizing text
- Helping with writing and editing
- Coding assistance
- General knowledge tasks`;

            const systemMessage = {
                role: 'system' as const,
                content: getEnhancedSystemPrompt(basePrompt),
            };

            let fullResponse = '';

            await webllm.generate([systemMessage, ...allMessages], (chunk) => {
                fullResponse += chunk;
                setStreamingContent(fullResponse);
            });

            // Save the complete response
            await addMessage(convId, 'assistant', fullResponse);
            setMessages(prev => [...prev, {
                conversationId: convId!,
                role: 'assistant',
                content: fullResponse,
                createdAt: new Date(),
            }]);
            setStreamingContent('');

            // Update conversation title if it's the first message
            if (messages.length === 0) {
                await updateConversationTitle(convId, content.slice(0, 50) + (content.length > 50 ? '...' : ''));
                await refreshConversations();
            }
        } catch (error) {
            console.error('Failed to generate response:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to generate response';
            await addMessage(convId, 'assistant', `❌ Error: ${errorMessage}`);
            setMessages(prev => [...prev, {
                conversationId: convId!,
                role: 'assistant',
                content: `❌ Error: ${errorMessage}`,
                createdAt: new Date(),
            }]);
            setStreamingContent('');
        }
    }, [currentConversationId, webllm, messages, refreshConversations]);

    return {
        ...webllm,
        messages,
        conversations,
        currentConversationId,
        sendMessage,
        createNewChat,
        loadConversation,
        deleteChat,
        renameChat,
        refreshConversations,
        streamingContent,
    };
}
