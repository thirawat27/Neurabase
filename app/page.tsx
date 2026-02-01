"use client";

import { useState, useCallback } from 'react';
import { useChat } from '@/hooks/useChat';
import { ModelSelector } from '@/components/models/ModelSelector';
import { SettingsModal } from '@/components/settings/SettingsModal';
import { useLanguage } from '@/components/LanguageProvider';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { ChatInput } from '@/components/chat/ChatInput';

export default function Home() {
  const {
    messages,
    streamingContent,
    isGenerating,
    status,
    progress,
    selectedModel,
    sendMessage,
    stopGeneration,
    loadModel,
    createNewChat,
    conversations,
    currentConversationId,
    loadConversation,
    deleteChat,
    renameChat
  } = useChat();

  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSend = useCallback(async () => {
    if (!input.trim() || status !== 'ready') return;
    const msg = input;
    setInput('');
    await sendMessage(msg);
  }, [input, status, sendMessage]);

  const handleSuggestionClick = useCallback((text: string) => {
    setInput(text);
  }, []);

  const handleModelSelect = useCallback((id: string) => {
    loadModel(id);
  }, [loadModel]);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  const handleOpenModelSelector = useCallback(() => {
    setIsModelSelectorOpen(true);
  }, []);

  const handleOpenSettings = useCallback(() => {
    setIsSettingsOpen(true);
  }, []);

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <AppSidebar
        isOpen={isSidebarOpen}
        t={t}
        conversations={conversations}
        currentConversationId={currentConversationId}
        selectedModel={selectedModel}
        onNewChat={createNewChat}
        onSelectChat={loadConversation}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative h-full">
        <AppHeader
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={handleToggleSidebar}
          t={t}
          selectedModel={selectedModel}
          status={status}
          progress={progress}
          onOpenModelSelector={handleOpenModelSelector}
          onOpenSettings={handleOpenSettings}
        />

        {/* Chat View */}
        <div className="flex-1 min-h-0 relative bg-background flex flex-col">
          <div className="flex-1 min-h-0">
            <ChatInterface
              status={status}
              t={t}
              onInitialize={handleOpenModelSelector}
              messages={messages}
              streamingContent={streamingContent}
              onSuggestionClick={handleSuggestionClick}
            />
          </div>

          <ChatInput
            input={input}
            setInput={setInput}
            status={status}
            isGenerating={isGenerating}
            onSend={handleSend}
            onStop={stopGeneration}
            t={t}
          />
        </div>
      </main>

      <ModelSelector
        open={isModelSelectorOpen}
        onOpenChange={setIsModelSelectorOpen}
        selectedModel={selectedModel}
        onSelectModel={handleModelSelect}
        status={status}
      />

      <SettingsModal
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
      />
    </div>
  );
}
