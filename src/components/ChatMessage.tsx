import React, { useState } from 'react';
import { Message } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import {
  Sparkles,
  User,
  Copy,
  Check,
  Volume2,
  VolumeX,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Globe,
  ExternalLink,
  Bot,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface Props {
  message: Message;
  onRegenerate?: () => void;
  isLastModelMessage?: boolean;
}

export const ChatMessage: React.FC<Props> = ({
  message,
  onRegenerate,
  isLastModelMessage,
}) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeechTTS = async () => {
    if (isPlayingAudio && audioElement) {
      audioElement.pause();
      setIsPlayingAudio(false);
      return;
    }

    try {
      setAudioLoading(true);
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message.text }),
      });

      const data = await response.json();
      if (data.audio) {
        const audioSrc = `data:audio/mp3;base64,${data.audio}`;
        const audio = new Audio(audioSrc);
        setAudioElement(audio);

        audio.onended = () => setIsPlayingAudio(false);
        audio.onerror = () => setIsPlayingAudio(false);

        await audio.play();
        setIsPlayingAudio(true);
      }
    } catch (err) {
      console.error('Failed to play speech:', err);
    } finally {
      setAudioLoading(false);
    }
  };

  return (
    <div
      className={`py-6 px-4 md:px-6 transition-colors ${
        isUser
          ? 'bg-transparent'
          : 'bg-slate-50/80 dark:bg-slate-900/60 border-y border-slate-100 dark:border-slate-800/40'
      }`}
    >
      <div className="max-w-4xl mx-auto flex gap-4 md:gap-6 items-start">
        {/* Avatar */}
        <div
          className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shadow-sm ${
            isUser
              ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white'
              : message.isError
              ? 'bg-red-500/10 text-red-500 border border-red-500/20'
              : 'bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 text-white ring-2 ring-blue-500/20'
          }`}
        >
          {isUser ? (
            <User className="w-5 h-5" />
          ) : message.isError ? (
            <AlertCircle className="w-5 h-5 text-red-500" />
          ) : (
            <Sparkles className="w-5 h-5" />
          )}
        </div>

        {/* Message Content Body */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Header Role Label */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              {isUser ? 'You' : 'Gemini AI'}
              {!isUser && message.modelUsed && (
                <span className="normal-case text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-medium border border-blue-200 dark:border-blue-900/50">
                  {message.modelUsed.includes('pro') ? 'Gemini Pro' : 'Gemini Flash'}
                </span>
              )}
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          {/* User Attached Image Preview */}
          {message.imageAttachment && (
            <div className="mt-2 mb-3">
              <img
                src={message.imageAttachment.dataUrl}
                alt="Uploaded Attachment"
                className="max-h-64 rounded-xl border border-slate-200 dark:border-slate-700 object-cover shadow-sm hover:scale-[1.01] transition-transform"
              />
            </div>
          )}

          {/* Main Text Content */}
          {message.isError ? (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-sm">
              <p className="font-semibold mb-1">Response Error</p>
              <p className="text-xs text-red-600 dark:text-red-400">{message.text}</p>
            </div>
          ) : isUser ? (
            <div className="text-slate-900 dark:text-slate-100 text-sm md:text-base whitespace-pre-wrap leading-relaxed">
              {message.text}
            </div>
          ) : (
            <div className="relative">
              <MarkdownRenderer content={message.text || 'Thinking...'} />
              {message.isStreaming && (
                <span className="inline-block w-2 h-4 ml-1 bg-blue-500 animate-pulse rounded-sm align-middle" />
              )}
            </div>
          )}

          {/* Grounding Sources / Web Citations */}
          {message.groundingSources && message.groundingSources.length > 0 && (
            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
              <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <Globe className="w-3.5 h-3.5 text-blue-500" />
                <span>Sources & Grounding Links:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {message.groundingSources.map((source, index) => (
                  <a
                    key={index}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-xs text-slate-700 dark:text-slate-300 transition-colors border border-slate-200/80 dark:border-slate-700/80"
                  >
                    <span className="truncate max-w-[180px]">{source.title}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Action Toolbar for AI Responses */}
          {!isUser && !message.isStreaming && message.text && (
            <div className="flex items-center gap-1 pt-2 text-slate-400">
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors flex items-center gap-1 text-xs"
                title="Copy response"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={handleSpeechTTS}
                disabled={audioLoading}
                className={`p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs ${
                  isPlayingAudio
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title={isPlayingAudio ? 'Stop audio' : 'Listen to response'}
              >
                {audioLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                ) : isPlayingAudio ? (
                  <VolumeX className="w-4 h-4 text-blue-500" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              {onRegenerate && isLastModelMessage && (
                <button
                  onClick={onRegenerate}
                  className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors flex items-center gap-1 text-xs"
                  title="Regenerate response"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}

              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

              <button
                onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
                className={`p-1.5 rounded-lg transition-colors ${
                  feedback === 'up'
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
                title="Good response"
              >
                <ThumbsUp className="w-4 h-4" />
              </button>

              <button
                onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
                className={`p-1.5 rounded-lg transition-colors ${
                  feedback === 'down'
                    ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
                title="Bad response"
              >
                <ThumbsDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
