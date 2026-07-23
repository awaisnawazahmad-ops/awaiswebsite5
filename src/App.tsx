import React, { useState, useEffect, useRef } from 'react';
import { ChatSession, Message, Persona } from './types';
import { SYSTEM_PERSONAS } from './data/personas';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { ImageStudio } from './components/ImageStudio';
import { SettingsModal } from './components/SettingsModal';
import {
  Sparkles,
  Code2,
  Languages,
  Feather,
  GraduationCap,
  Globe,
  Wand2,
  Zap,
  ArrowRight,
  Bot,
} from 'lucide-react';

export default function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('gemini_theme') === 'dark' || true; // Default dark
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('gemini_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('gemini_theme', 'light');
    }
  }, [isDarkMode]);

  // Sidebar Open State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Active View Mode ('chat' | 'image-studio')
  const [activeMode, setActiveMode] = useState<'chat' | 'image-studio'>('chat');

  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [globalSystemInstruction, setGlobalSystemInstruction] = useState<string>(() => {
    return localStorage.getItem('gemini_system_instruction') || '';
  });

  // Chat Sessions State
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('gemini_chat_sessions');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load saved sessions', e);
    }
    const initialSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Conversation',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      model: 'gemini-3.6-flash',
      enableSearch: false,
    };
    return [initialSession];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    return sessions[0]?.id || Date.now().toString();
  });

  const [selectedPersona, setSelectedPersona] = useState<Persona | undefined>(undefined);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.6-flash');
  const [enableSearch, setEnableSearch] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Get active current session
  const currentSession = sessions.find((s) => s.id === currentSessionId) || sessions[0];

  // Save sessions to localStorage
  useEffect(() => {
    localStorage.setItem('gemini_chat_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Auto-scroll chat to bottom when messages update
  useEffect(() => {
    if (activeMode === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentSession?.messages, isLoading, activeMode]);

  // Keyboard shortcut Ctrl+K for New Chat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleNewChat();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Create new chat
  const handleNewChat = (persona?: Persona) => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: persona ? `${persona.title}` : 'New Conversation',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      model: selectedModel,
      systemInstruction: persona ? persona.systemInstruction : globalSystemInstruction,
      enableSearch,
    };

    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setSelectedPersona(persona);
    setActiveMode('chat');
  };

  // Delete chat
  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      if (updated.length === 0) {
        const fresh: ChatSession = {
          id: Date.now().toString(),
          title: 'New Conversation',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [],
          model: selectedModel,
          enableSearch: false,
        };
        setCurrentSessionId(fresh.id);
        return [fresh];
      }
      if (currentSessionId === id) {
        setCurrentSessionId(updated[0].id);
      }
      return updated;
    });
  };

  // Rename chat
  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle, updatedAt: Date.now() } : s))
    );
  };

  // Toggle pin chat
  const handleTogglePinSession = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s))
    );
  };

  // Stop Generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
    }
  };

  // Send Message & Stream Response
  const handleSendMessage = async (
    text: string,
    imageAttachment?: { dataUrl: string; mimeType: string }
  ) => {
    if (!text.trim() && !imageAttachment) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: Date.now(),
      imageAttachment,
    };

    const isFirstMessage = currentSession.messages.length === 0;
    const generatedTitle = isFirstMessage
      ? text.trim().slice(0, 32) || 'Image Analysis'
      : currentSession.title;

    // Update current session with user message
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === currentSessionId) {
          return {
            ...s,
            title: generatedTitle,
            updatedAt: Date.now(),
            messages: [...s.messages, userMessage],
          };
        }
        return s;
      })
    );

    setIsLoading(true);

    // Prepare streaming model placeholder message
    const modelMessageId = (Date.now() + 1).toString();
    const modelMessage: Message = {
      id: modelMessageId,
      role: 'model',
      text: '',
      timestamp: Date.now(),
      isStreaming: true,
      modelUsed: selectedModel,
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentSessionId
          ? { ...s, messages: [...s.messages, modelMessage] }
          : s
      )
    );

    abortControllerRef.current = new AbortController();

    try {
      const messagesForPayload = [...currentSession.messages, userMessage];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          model: selectedModel,
          messages: messagesForPayload,
          systemInstruction:
            selectedPersona?.systemInstruction ||
            globalSystemInstruction ||
            undefined,
          enableSearch,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server error occurred');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let accumulatedText = '';
        let accumulatedSources: any[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.replace('data: ', '').trim();
              if (dataStr === '[DONE]') {
                break;
              }

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                if (parsed.text) {
                  accumulatedText += parsed.text;
                }
                if (parsed.sources && Array.isArray(parsed.sources)) {
                  accumulatedSources = parsed.sources;
                }

                // Update model message in state
                setSessions((prev) =>
                  prev.map((s) => {
                    if (s.id === currentSessionId) {
                      const updatedMsgs = s.messages.map((m) =>
                        m.id === modelMessageId
                          ? {
                              ...m,
                              text: accumulatedText,
                              groundingSources:
                                accumulatedSources.length > 0
                                  ? accumulatedSources
                                  : m.groundingSources,
                            }
                          : m
                      );
                      return { ...s, messages: updatedMsgs };
                    }
                    return s;
                  })
                );
              } catch (e) {
                // Ignore chunk parse glitch
              }
            }
          }
        }
      }

      // Mark streaming done
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === currentSessionId) {
            const updatedMsgs = s.messages.map((m) =>
              m.id === modelMessageId ? { ...m, isStreaming: false } : m
            );
            return { ...s, messages: updatedMsgs };
          }
          return s;
        })
      );
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Generation stopped by user');
      } else {
        console.error('Chat error:', err);
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id === currentSessionId) {
              const updatedMsgs = s.messages.map((m) =>
                m.id === modelMessageId
                  ? {
                      ...m,
                      text: err.message || 'An unexpected error occurred.',
                      isStreaming: false,
                      isError: true,
                    }
                  : m
              );
              return { ...s, messages: updatedMsgs };
            }
            return s;
          })
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Regenerate last response
  const handleRegenerate = () => {
    if (currentSession.messages.length < 2 || isLoading) return;
    let lastUserIndex = -1;
    for (let i = currentSession.messages.length - 1; i >= 0; i--) {
      if (currentSession.messages[i].role === 'user') {
        lastUserIndex = i;
        break;
      }
    }
    if (lastUserIndex === -1) return;

    const lastUserMsg = currentSession.messages[lastUserIndex];
    // Remove messages from last user message onwards
    const trimmedMsgs = currentSession.messages.slice(0, lastUserIndex);

    setSessions((prev) =>
      prev.map((s) => (s.id === currentSessionId ? { ...s, messages: trimmedMsgs } : s))
    );

    handleSendMessage(lastUserMsg.text, lastUserMsg.imageAttachment);
  };

  // Transfer image from ImageStudio to Chat
  const handleSendImageToChat = (dataUrl: string, promptText: string) => {
    handleNewChat();
    setActiveMode('chat');
    setTimeout(() => {
      handleSendMessage(promptText, { dataUrl, mimeType: 'image/png' });
    }, 100);
  };

  // Export conversations JSON
  const handleExportChats = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sessions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `gemini_chats_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleClearAllChats = () => {
    localStorage.removeItem('gemini_chat_sessions');
    const initialSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Conversation',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      model: 'gemini-3.6-flash',
      enableSearch: false,
    };
    setSessions([initialSession]);
    setCurrentSessionId(initialSession.id);
  };

  return (
    <div className="flex h-screen bg-white dark:bg-slate-900 font-sans antialiased overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        onTogglePinSession={handleTogglePinSession}
        activeMode={activeMode}
        onSelectMode={setActiveMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        isOpen={isSidebarOpen}
        onToggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
        onExportChats={handleExportChats}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative bg-white dark:bg-slate-900">
        {/* Top Header Navbar */}
        <Header
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          enableSearch={enableSearch}
          onToggleSearch={setEnableSearch}
          selectedPersona={selectedPersona}
          onSelectPersona={setSelectedPersona}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onNewChat={handleNewChat}
          activeMode={activeMode}
        />

        {/* View Mode Switching */}
        {activeMode === 'image-studio' ? (
          <ImageStudio onSendImageToChat={handleSendImageToChat} />
        ) : (
          <div className="flex-1 flex flex-col min-h-0 relative">
            {/* Messages Feed or Empty State */}
            {currentSession.messages.length === 0 ? (
              <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center justify-center">
                <div className="max-w-3xl w-full text-center space-y-8 animate-fadeIn">
                  {/* Hero Greeting */}
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50 text-xs font-semibold">
                      <Sparkles className="w-4 h-4 text-blue-500" />
                      <span>Hello! How can I help you today?</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                      Gemini Intelligent AI Assistant
                    </h1>
                    <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                      Ask questions, generate code, analyze images, research live web info, or converse in Urdu & English.
                    </p>
                  </div>

                  {/* Suggestion Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left pt-4">
                    {SYSTEM_PERSONAS.flatMap((p) =>
                      p.samplePrompts.slice(0, 1).map((prompt, idx) => (
                        <button
                          key={`${p.id}-${idx}`}
                          onClick={() => handleSendMessage(prompt)}
                          className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 transition-all hover:scale-[1.01] hover:border-blue-500/50 group flex flex-col justify-between h-28"
                        >
                          <p className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                            "{prompt}"
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="font-medium text-slate-500 dark:text-slate-400">
                              {p.title}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Conversation Messages Stream */
              <div className="flex-1 overflow-y-auto">
                <div className="divide-y divide-slate-100 dark:divide-slate-800/40 pb-6">
                  {currentSession.messages.map((msg, index) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      onRegenerate={handleRegenerate}
                      isLastModelMessage={
                        index === currentSession.messages.length - 1 && msg.role === 'model'
                      }
                    />
                  ))}
                  <div ref={chatBottomRef} />
                </div>
              </div>
            )}

            {/* Sticky Bottom Input Bar */}
            <ChatInput
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              onStopGeneration={handleStopGeneration}
              enableSearch={enableSearch}
              onToggleSearch={setEnableSearch}
            />
          </div>
        )}
      </div>

      {/* Global Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        systemInstruction={globalSystemInstruction}
        onSaveSystemInstruction={(inst) => {
          setGlobalSystemInstruction(inst);
          localStorage.setItem('gemini_system_instruction', inst);
        }}
        onClearAllChats={handleClearAllChats}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onExportChats={handleExportChats}
      />
    </div>
  );
}
