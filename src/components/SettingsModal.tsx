import React, { useState, useEffect } from 'react';
import { X, Key, Cpu, Trash2, Check, ShieldCheck, Download, Moon, Sun, Sparkles } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  systemInstruction: string;
  onSaveSystemInstruction: (instruction: string) => void;
  onClearAllChats: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onExportChats: () => void;
}

export const SettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  systemInstruction,
  onSaveSystemInstruction,
  onClearAllChats,
  isDarkMode,
  onToggleDarkMode,
  onExportChats,}) => {
  const [instruction, setInstruction] = useState(systemInstruction);
  const [saved, setSaved] = useState(false);
  const [apiHealth, setApiHealth] = useState<{ status: string; hasKey: boolean } | null>(null);

  useEffect(() => {
    setInstruction(systemInstruction);
  }, [systemInstruction]);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/health')
        .then((res) => res.json())
        .then((data) => setApiHealth(data))
        .catch((err) => console.error('Health check failed', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveSystemInstruction(instruction);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">
              Gemini Studio Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* API Status Banner */}
          <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div>
                <p className="font-bold text-blue-900 dark:text-blue-200">
                  Server-Side Gemini API Engine
                </p>
                <p className="text-blue-700 dark:text-blue-400 text-[11px] mt-0.5">
                  Your Gemini API key is managed securely in the server environment.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] uppercase">
              Connected
            </span>
          </div>

          {/* System Instruction / Persona Customizer */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Global System Instruction
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Guide how Gemini responds across all conversation turns (e.g. tone, language, detail level).
            </p>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="E.g., You are a concise assistant. Provide short, direct answers with bullet points."
              rows={4}
              className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-blue-500 text-xs md:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 resize-none"
            />
          </div>

          {/* Theme & Data Controls */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Preferences & Data
            </p>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs">
              <div className="flex items-center gap-2">
                {isDarkMode ? (
                  <Moon className="w-4 h-4 text-indigo-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Dark Mode Theme
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleDarkMode}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  isDarkMode ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isDarkMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <button
              onClick={onExportChats}
              className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-emerald-500" />
                <span>Download Backup of All Conversations</span>
              </div>
              <span className="text-[10px] text-slate-400">JSON</span>
            </button>

            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete all conversation history?')) {
                  onClearAllChats();
                  onClose();
                }
              }}
              className="w-full p-3 rounded-2xl bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2 transition-colors border border-red-200/50 dark:border-red-900/30"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Chat Sessions</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save System Settings</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
