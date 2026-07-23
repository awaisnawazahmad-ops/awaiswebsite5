import React, { useState } from 'react';
import { ImageGenResult } from '../types';
import {
  Sparkles,
  Download,
  Copy,
  Check,
  Wand2,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  X,
  Send,
  Sliders,
  Trash2,
} from 'lucide-react';

interface Props {
  onSendImageToChat: (dataUrl: string, prompt: string) => void;
}

export const ImageStudio: React.FC<Props> = ({ onSendImageToChat }) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [selectedStyle, setSelectedStyle] = useState('Photorealistic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [results, setResults] = useState<ImageGenResult[]>(() => {
    try {
      const saved = localStorage.getItem('gemini_generated_images');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeModalImage, setActiveModalImage] = useState<ImageGenResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stylePresets = [
    { name: 'Photorealistic', hint: 'ultra-detailed photorealistic 8k photo, highly detailed lighting' },
    { name: 'Digital Art', hint: 'vibrant digital art, trending on artstation, detailed vector graphics' },
    { name: 'Anime / Manga', hint: 'masterpiece anime style illustration, soft atmospheric shading, Makoto Shinkai aesthetic' },
    { name: 'Cyberpunk', hint: 'neon lights, futuristic cyberpunk city, dark rainy atmosphere, synthwave colors' },
    { name: '3D Render', hint: '3D Pixar-style octane render, soft ambient occlusion, cute character design' },
    { name: 'Watercolor', hint: 'artistic watercolor painting, delicate brushstrokes, pastel color palette' },
  ];

  const aspectRatios = [
    { label: '1:1 Square', value: '1:1' },
    { label: '16:9 Widescreen', value: '16:9' },
    { label: '9:16 Portrait', value: '9:16' },
    { label: '4:3 Standard', value: '4:3' },
  ];

  const handleEnhancePrompt = async () => {
    if (!prompt.trim() || isEnhancing) return;
    setIsEnhancing(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemini-3.6-flash',
          messages: [
            {
              role: 'user',
              text: `Expand and enhance the following short image generation prompt to make it super detailed, descriptive, artistic, and suitable for an AI image generator. Prompt: "${prompt}". Return ONLY the enhanced prompt string without explanations.`,
            },
          ],
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let enhanced = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n\n');
          for (const line of lines) {
            if (line.startsWith('data: ') && !line.includes('[DONE]')) {
              try {
                const data = JSON.parse(line.replace('data: ', ''));
                if (data.text) enhanced += data.text;
              } catch (e) {
                // ignore
              }
            }
          }
        }
      }

      if (enhanced.trim()) {
        setPrompt(enhanced.trim());
      }
    } catch (err) {
      console.error('Enhance error:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setErrorMessage('');

    const preset = stylePresets.find((s) => s.name === selectedStyle);
    const finalPrompt = preset ? `${prompt}, ${preset.hint}` : prompt;

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          aspectRatio,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Failed to generate image');
      }

      const newResult: ImageGenResult = {
        id: Date.now().toString(),
        prompt: prompt,
        imageUrl: data.imageUrl,
        timestamp: Date.now(),
        aspectRatio,
      };

      const updated = [newResult, ...results];
      setResults(updated);
      localStorage.setItem('gemini_generated_images', JSON.stringify(updated.slice(0, 30)));
    } catch (err: any) {
      console.error('Generation failure:', err);
      setErrorMessage(err.message || 'Image generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (imgUrl: string, promptText: string) => {
    const link = document.createElement('a');
    link.href = imgUrl;
    link.download = `gemini-art-${promptText.slice(0, 20).replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = (id: string, imgUrl: string) => {
    navigator.clipboard.writeText(imgUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteImage = (id: string) => {
    const updated = results.filter((r) => r.id !== id);
    setResults(updated);
    localStorage.setItem('gemini_generated_images', JSON.stringify(updated));
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Studio Banner */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gemini AI Image Studio</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 bg-clip-text text-transparent">
            Transform Your Words Into Visual Art
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Generate stunning high-resolution artwork, concept designs, logos, and photorealistic imagery powered by Gemini's multimodal models.
          </p>
        </div>

        {/* Generator Controls Form */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-5">
          {/* Main Prompt Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Image Description / Prompt
              </label>
              <button
                type="button"
                onClick={handleEnhancePrompt}
                disabled={!prompt.trim() || isEnhancing}
                className="flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold disabled:opacity-50 transition-colors"
              >
                {isEnhancing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5" />
                )}
                <span>Magic Enhance Prompt</span>
              </button>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., A majestic futuristic cybernetic wolf standing atop a rainy neon-lit skyscraper overlooking a cyberpunk metropolis at midnight..."
              rows={3}
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 outline-none focus:border-purple-500 text-sm md:text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 resize-none transition-all"
            />
          </div>

          {/* Style Presets */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Artistic Style
            </label>
            <div className="flex flex-wrap gap-2">
              {stylePresets.map((style) => (
                <button
                  key={style.name}
                  type="button"
                  onClick={() => setSelectedStyle(style.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    selectedStyle === style.name
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Aspect Ratio
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {aspectRatios.map((ratio) => (
                <button
                  key={ratio.value}
                  type="button"
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                    aspectRatio === ratio.value
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <span>{ratio.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-medium">
              {errorMessage}
            </div>
          )}

          {/* Submit Action */}
          <button
            onClick={() => handleGenerate()}
            disabled={!prompt.trim() || isGenerating}
            className={`w-full py-3.5 px-6 rounded-2xl font-bold text-sm md:text-base flex items-center justify-center gap-2.5 transition-all duration-200 ${
              prompt.trim() && !isGenerating
                ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 hover:scale-[1.01] active:scale-[0.99]'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Creating Artwork with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate AI Artwork</span>
              </>
            )}
          </button>
        </div>

        {/* Gallery Results Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-purple-500" />
            <span>Generated Artwork Gallery ({results.length})</span>
          </h2>

          {results.length === 0 ? (
            <div className="text-center py-12 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-400 space-y-2">
              <ImageIcon className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700" />
              <p className="text-sm font-medium">No artwork generated yet.</p>
              <p className="text-xs">Type a prompt above and click "Generate AI Artwork".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((res) => (
                <div
                  key={res.id}
                  className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-square overflow-hidden bg-slate-900">
                    <img
                      src={res.imageUrl}
                      alt={res.prompt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Hover Overlay Controls */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setActiveModalImage(res)}
                          className="p-2 bg-black/60 hover:bg-black rounded-lg text-white transition-colors"
                          title="Zoom / View Full HD"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteImage(res.id)}
                          className="p-2 bg-red-600/80 hover:bg-red-600 rounded-lg text-white transition-colors"
                          title="Delete image"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDownload(res.imageUrl, res.prompt)}
                          className="flex-1 py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>

                        <button
                          onClick={() =>
                            onSendImageToChat(
                              res.imageUrl,
                              `Analyze this AI generated image based on prompt: "${res.prompt}"`
                            )
                          }
                          className="py-1.5 px-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                          title="Send to Chat"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium line-clamp-2">
                      {res.prompt}
                    </p>
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{res.aspectRatio} Ratio</span>
                      <span>{new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Full Resolution Image Zoom Modal */}
      {activeModalImage && (
        <div
          onClick={() => setActiveModalImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex flex-col relative"
          >
            <button
              onClick={() => setActiveModalImage(null)}
              className="absolute top-3 right-3 z-10 p-2 bg-black/70 hover:bg-black rounded-full text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeModalImage.imageUrl}
              alt={activeModalImage.prompt}
              className="max-h-[75vh] w-auto object-contain mx-auto"
            />
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-white text-xs">
              <p className="font-medium pr-4">{activeModalImage.prompt}</p>
              <button
                onClick={() => handleDownload(activeModalImage.imageUrl, activeModalImage.prompt)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold flex items-center gap-2 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Save Full Image</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
