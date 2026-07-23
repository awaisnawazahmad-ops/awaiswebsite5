import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  Mic,
  MicOff,
  Globe,
  X,
  Sparkles,
  StopCircle,
  Image as ImageIcon,
} from 'lucide-react';

interface Props {
  onSendMessage: (text: string, imageAttachment?: { dataUrl: string; mimeType: string }) => void;
  isLoading: boolean;
  onStopGeneration?: () => void;
  enableSearch: boolean;
  onToggleSearch: (enabled: boolean) => void;
}

export const ChatInput: React.FC<Props> = ({
  onSendMessage,
  isLoading,
  onStopGeneration,
  enableSearch,
  onToggleSearch,
}) => {
  const [text, setText] = useState('');
  const [imageAttachment, setImageAttachment] = useState<{ dataUrl: string; mimeType: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-resize textarea based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!text.trim() && !imageAttachment) || isLoading) return;

    onSendMessage(text.trim(), imageAttachment || undefined);
    setText('');
    setImageAttachment(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageAttachment({
          dataUrl: event.target.result as string,
          mimeType: file.type,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleSpeechRecognition = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-4 pt-1">
      <div className="relative bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-lg hover:shadow-xl focus-within:border-blue-500/80 dark:focus-within:border-blue-500/80 transition-all duration-200">
        {/* Attached Image Thumbnail */}
        {imageAttachment && (
          <div className="p-3 pb-0 flex items-center gap-2">
            <div className="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
              <img
                src={imageAttachment.dataUrl}
                alt="Attachment"
                className="w-16 h-16 object-cover"
              />
              <button
                type="button"
                onClick={() => setImageAttachment(null)}
                className="absolute top-1 right-1 p-1 bg-black/70 hover:bg-black rounded-full text-white transition-colors"
                title="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Image attached (Vision model active)
            </span>
          </div>
        )}

        {/* Input Textarea */}
        <form onSubmit={handleSubmit} className="p-3">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isRecording
                ? 'Listening... Speak now...'
                : 'Ask Gemini anything, upload image, or type prompt...'
            }
            rows={1}
            className="w-full bg-transparent resize-none outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm md:text-base leading-relaxed px-1"
          />

          {/* Bottom Toolbar */}
          <div className="flex items-center justify-between pt-2 mt-1 border-t border-slate-100 dark:border-slate-700/50">
            {/* Left Controls: File Upload & Grounding Switch */}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors flex items-center gap-1.5 text-xs font-medium"
                title="Attach Image"
              >
                <Paperclip className="w-4 h-4 text-blue-500" />
                <span className="hidden sm:inline">Attach</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSearch(!enableSearch)}
                className={`p-2 rounded-xl transition-all flex items-center gap-1.5 text-xs font-medium border ${
                  enableSearch
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 border-transparent'
                }`}
                title="Toggle Google Search Grounding for live web answers"
              >
                <Globe className={`w-4 h-4 ${enableSearch ? 'text-blue-600 dark:text-blue-400' : ''}`} />
                <span className="hidden sm:inline">Search Web</span>
                {enableSearch && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                )}
              </button>
            </div>

            {/* Right Controls: Mic & Submit */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                className={`p-2 rounded-xl transition-colors ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60'
                }`}
                title={isRecording ? 'Stop Recording' : 'Voice Input'}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {isLoading ? (
                <button
                  type="button"
                  onClick={onStopGeneration}
                  className="p-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
                  title="Stop Response"
                >
                  <StopCircle className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!text.trim() && !imageAttachment}
                  className={`p-2.5 rounded-xl transition-all duration-200 flex items-center justify-center ${
                    text.trim() || imageAttachment
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:shadow-blue-500/25 hover:scale-105 active:scale-95'
                      : 'bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  }`}
                  title="Send Message"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
      <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 mt-2">
        Gemini AI Studio can make mistakes. Verify important facts with Google Search grounding.
      </p>
    </div>
  );
};
