import React, { useState } from 'react';
import { Persona } from '../types';
import { SYSTEM_PERSONAS } from '../data/personas';
import {
  Menu,
  Sparkles,
  ChevronDown,
  Globe,
  Bot,
  Plus,
  Zap,
  BrainCircuit,
  SlidersHorizontal,
  Image as ImageIcon,
} from 'lucide-react';

interface Props {
  selectedModel: string;
  onSelectModel: (model: string) => void;
  enableSearch: boolean;
  onToggleSearch: (enabled: boolean) => void;
  selectedPersona?: Persona;
  onSelectPersona: (persona: Persona) => void;
  onToggleSidebar: () => void;
  onNewChat: () => void;
  activeMode: 'chat' | 'image-studio';
}

export const Header: React.FC<Props> = ({
  selectedModel,
  onSelectModel,
  enableSearch,
  onToggleSearch,
  selectedPersona,
  onSelectPersona,
  onToggleSidebar,
  onNewChat,
  activeMode,
}) => {
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [showPersonaDropdown, setShowPersonaDropdown] = useState(false);

  const models = [
    {
      id: 'gemini-3.6-flash',
      name: 'Gemini 3.6 Flash',
      badge: 'Fast & Smart',
      description: 'Default model for everyday questions, coding, writing, and general tasks.',
      icon: <Zap className="w-4 h-4 text-amber-500" />,
    },
    {
      id: 'gemini-3.1-pro-preview',
      name: 'Gemini 3.1 Pro Reasoning',
      badge: 'Deep Reasoning',
      description: 'Advanced model for complex logic, multi-step math, research & architecture.',
      icon: <BrainCircuit className="w-4 h-4 text-purple-500" />,
    },
  ];

  const currentModelObj = models.find((m) => m.id === selectedModel) || models[0];

  return (
    <header className="h-16 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 px-4 md:px-6 flex items-center justify-between shadow-xs">
      {/* Left: Sidebar Toggle & App Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mode Title or Model Picker */}
        {activeMode === 'image-studio' ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                AI Image Studio
              </h2>
              <p className="text-[10px] text-purple-600 dark:text-purple-400 font-medium">
                Gemini Nano Flash Image Model
              </p>
            </div>
          </div>
        ) : (
          /* Model Selector Dropdown */
          <div className="relative">
            <button
              onClick={() => {
                setShowModelDropdown(!showModelDropdown);
                setShowPersonaDropdown(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-100 font-semibold text-xs md:text-sm transition-all border border-slate-200 dark:border-slate-700"
            >
              {currentModelObj.icon}
              <span>{currentModelObj.name}</span>
              <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-medium">
                {currentModelObj.badge}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
            </button>

            {/* Dropdown Menu */}
            {showModelDropdown && (
              <div className="absolute top-full left-0 mt-2 w-72 md:w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-2 z-50">
                <p className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Select AI Model
                </p>
                <div className="space-y-1">
                  {models.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        onSelectModel(m.id);
                        setShowModelDropdown(false);
                      }}
                      className={`w-full p-3 rounded-xl text-left transition-all flex items-start gap-3 ${
                        selectedModel === m.id
                          ? 'bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="mt-0.5">{m.icon}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                            {m.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {m.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                          {m.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {/* Persona Selector Badge */}
        {activeMode === 'chat' && (
          <div className="relative hidden sm:block">
            <button
              onClick={() => {
                setShowPersonaDropdown(!showPersonaDropdown);
                setShowModelDropdown(false);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs transition-colors border border-slate-200 dark:border-slate-700"
              title="Change Persona / System Role"
            >
              <Bot className="w-3.5 h-3.5 text-blue-500" />
              <span className="truncate max-w-[120px]">
                {selectedPersona ? selectedPersona.title : 'Default Assistant'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showPersonaDropdown && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-2 z-50">
                <p className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Select Persona
                </p>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {SYSTEM_PERSONAS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectPersona(p);
                        setShowPersonaDropdown(false);
                      }}
                      className={`w-full p-2.5 rounded-xl text-left text-xs transition-colors ${
                        selectedPersona?.id === p.id
                          ? 'bg-blue-50 dark:bg-blue-950/60 font-semibold text-blue-600 dark:text-blue-300'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <p className="font-medium text-slate-800 dark:text-slate-200">{p.title}</p>
                      <p className="text-[10px] text-slate-400 truncate">{p.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Google Search Grounding Button */}
        {activeMode === 'chat' && (
          <button
            onClick={() => onToggleSearch(!enableSearch)}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
              enableSearch
                ? 'bg-blue-500 text-white border-blue-600 shadow-sm shadow-blue-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title="Search Web Grounding"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Search Grounding</span>
          </button>
        )}

        {/* Quick New Chat Button */}
        <button
          onClick={onNewChat}
          className="p-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
          title="New Chat"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
