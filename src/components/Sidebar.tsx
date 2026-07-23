import React, { useState } from 'react';
import { ChatSession, Persona } from '../types';
import { SYSTEM_PERSONAS } from '../data/personas';
import {
  Plus,
  MessageSquare,
  Pin,
  Trash2,
  Edit2,
  Search,
  Image as ImageIcon,
  Sparkles,
  Settings,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Code2,
  Languages,
  Feather,
  GraduationCap,
  Bot,
  Check,
  X,
  FileDown,
} from 'lucide-react';

interface Props {
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: (persona?: Persona) => void;
  onDeleteSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  onTogglePinSession: (id: string) => void;
  activeMode: 'chat' | 'image-studio';
  onSelectMode: (mode: 'chat' | 'image-studio') => void;
  onOpenSettings: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  onExportChats: () => void;
}

export const Sidebar: React.FC<Props> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  onTogglePinSession,
  activeMode,
  onSelectMode,
  onOpenSettings,
  isDarkMode,
  onToggleDarkMode,
  isOpen,
  onToggleOpen,
  onExportChats,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [showPersonas, setShowPersonas] = useState(false);

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedSessions = filteredSessions.filter((s) => s.pinned);
  const unpinnedSessions = filteredSessions.filter((s) => !s.pinned);

  const handleStartRename = (e: React.MouseEvent, s: ChatSession) => {
    e.stopPropagation();
    setEditingId(s.id);
    setEditingTitle(s.title);
  };

  const handleSaveRename = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (editingTitle.trim()) {
      onRenameSession(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  const getPersonaIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code2':
        return <Code2 className="w-4 h-4 text-emerald-500" />;
      case 'Languages':
        return <Languages className="w-4 h-4 text-purple-500" />;
      case 'Feather':
        return <Feather className="w-4 h-4 text-amber-500" />;
      case 'GraduationCap':
        return <GraduationCap className="w-4 h-4 text-blue-500" />;
      default:
        return <Sparkles className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onToggleOpen}
          className="md:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-100 flex flex-col transition-all duration-300 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:w-72'
        } border-r border-slate-800 shadow-xl`}
      >
        {/* Header Branding */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                Gemini AI Studio
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider">
                POWERED BY GEMINI 3.6
              </p>
            </div>
          </div>
          <button
            onClick={onToggleOpen}
            className="md:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="p-3 space-y-2">
          {/* New Chat Button */}
          <button
            onClick={() => {
              onSelectMode('chat');
              onNewChat();
            }}
            className={`w-full py-2.5 px-3.5 rounded-xl font-medium text-sm flex items-center justify-between transition-all duration-200 ${
              activeMode === 'chat'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 hover:brightness-110'
                : 'bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span>New Chat</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-white/20 text-white font-mono">
              Ctrl+K
            </span>
          </button>

          {/* AI Image Studio Button */}
          <button
            onClick={() => onSelectMode('image-studio')}
            className={`w-full py-2.5 px-3.5 rounded-xl font-medium text-sm flex items-center gap-2 transition-all duration-200 border ${
              activeMode === 'image-studio'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border-purple-500'
                : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border-slate-700/50 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-pink-400" />
            <span>AI Image Studio</span>
            <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-purple-500/30 text-purple-200 font-semibold">
              Nano
            </span>
          </button>
        </div>

        {/* Chat Search Input */}
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800/80 text-slate-200 text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-700/50 outline-none focus:border-blue-500 placeholder-slate-500 transition-colors"
            />
          </div>
        </div>

        {/* Persona Quick Picker Drawer Trigger */}
        <div className="px-3 py-1.5">
          <button
            onClick={() => setShowPersonas(!showPersonas)}
            className="w-full py-2 px-3 rounded-lg bg-slate-800/40 hover:bg-slate-800/80 border border-slate-800 flex items-center justify-between text-xs text-slate-300 transition-colors"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <Bot className="w-3.5 h-3.5 text-blue-400" />
              <span>AI Personas & Prompts</span>
            </span>
            <span className="text-[10px] text-blue-400">
              {showPersonas ? 'Hide' : 'Explore'}
            </span>
          </button>

          {/* Expanded Personas List */}
          {showPersonas && (
            <div className="mt-2 space-y-1 max-h-48 overflow-y-auto p-1.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs scrollbar-thin">
              {SYSTEM_PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  onClick={() => {
                    onSelectMode('chat');
                    onNewChat(persona);
                    setShowPersonas(false);
                  }}
                  className="w-full p-2 rounded-lg hover:bg-slate-800/90 text-left transition-colors flex items-start gap-2 group"
                >
                  <div className="mt-0.5">{getPersonaIcon(persona.iconName)}</div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">
                      {persona.title}
                    </p>
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {persona.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
          {/* Pinned Chats */}
          {pinnedSessions.length > 0 && (
            <div>
              <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                <Pin className="w-3 h-3 text-amber-400" />
                <span>Pinned</span>
              </p>
              <div className="space-y-1">
                {pinnedSessions.map((s) => (
                  <SessionItem
                    key={s.id}
                    session={s}
                    isActive={s.id === currentSessionId && activeMode === 'chat'}
                    editingId={editingId}
                    editingTitle={editingTitle}
                    setEditingTitle={setEditingTitle}
                    onSelect={() => {
                      onSelectMode('chat');
                      onSelectSession(s.id);
                    }}
                    onStartRename={(e) => handleStartRename(e, s)}
                    onSaveRename={(e) => handleSaveRename(e, s.id)}
                    onDelete={() => onDeleteSession(s.id)}
                    onTogglePin={() => onTogglePinSession(s.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Recent Conversations */}
          <div>
            <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Recent Chats
            </p>
            {unpinnedSessions.length === 0 && pinnedSessions.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs italic">
                No past chats yet. Start asking Gemini!
              </div>
            ) : (
              <div className="space-y-1">
                {unpinnedSessions.map((s) => (
                  <SessionItem
                    key={s.id}
                    session={s}
                    isActive={s.id === currentSessionId && activeMode === 'chat'}
                    editingId={editingId}
                    editingTitle={editingTitle}
                    setEditingTitle={setEditingTitle}
                    onSelect={() => {
                      onSelectMode('chat');
                      onSelectSession(s.id);
                    }}
                    onStartRename={(e) => handleStartRename(e, s)}
                    onSaveRename={(e) => handleSaveRename(e, s.id)}
                    onDelete={() => onDeleteSession(s.id)}
                    onTogglePin={() => onTogglePinSession(s.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Settings & Status */}
        <div className="p-3 border-t border-slate-800 space-y-2 bg-slate-950/40">
          <div className="flex items-center justify-between gap-1 text-slate-400 text-xs">
            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors flex items-center gap-2"
              title="Toggle Theme"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span>Dark</span>
                </>
              )}
            </button>

            <button
              onClick={onExportChats}
              className="p-2 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors flex items-center gap-1.5"
              title="Export Conversations"
            >
              <FileDown className="w-4 h-4 text-emerald-400" />
              <span>Export</span>
            </button>

            <button
              onClick={onOpenSettings}
              className="p-2 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

interface SessionItemProps {
  session: ChatSession;
  isActive: boolean;
  editingId: string | null;
  editingTitle: string;
  setEditingTitle: (val: string) => void;
  onSelect: () => void;
  onStartRename: (e: React.MouseEvent) => void;
  onSaveRename: (e: React.FormEvent) => void;
  onDelete: () => void;
  onTogglePin: () => void;
}

const SessionItem: React.FC<SessionItemProps> = ({
  session,
  isActive,
  editingId,
  editingTitle,
  setEditingTitle,
  onSelect,
  onStartRename,
  onSaveRename,
  onDelete,
  onTogglePin,
}) => {
  const isEditing = editingId === session.id;

  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer text-xs transition-all ${
        isActive
          ? 'bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30'
          : 'hover:bg-slate-800/80 text-slate-300'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-1 border-0">
        <MessageSquare
          className={`w-3.5 h-3.5 shrink-0 ${
            isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'
          }`}
        />
        {isEditing ? (
          <form onSubmit={onSaveRename} className="flex items-center gap-1 flex-1">
            <input
              type="text"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              className="w-full bg-slate-900 text-white px-1.5 py-0.5 rounded border border-blue-500 outline-none text-xs"
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
            <button type="submit" className="p-0.5 text-emerald-400">
              <Check className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <span className="truncate">{session.title}</span>
        )}
      </div>

      {/* Action Icons on Hover */}
      {!isEditing && (
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin();
            }}
            className="p-1 hover:text-amber-400 text-slate-500 transition-colors"
            title={session.pinned ? 'Unpin chat' : 'Pin chat'}
          >
            <Pin className={`w-3 h-3 ${session.pinned ? 'text-amber-400 fill-amber-400' : ''}`} />
          </button>
          <button
            onClick={onStartRename}
            className="p-1 hover:text-slate-200 text-slate-500 transition-colors"
            title="Rename chat"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 hover:text-red-400 text-slate-500 transition-colors"
            title="Delete chat"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
