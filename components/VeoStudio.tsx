
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Upload, Film, Loader2, Play, AlertCircle, Image as ImageIcon, RefreshCw, Settings2, MonitorPlay, X, Sparkles, Zap } from 'lucide-react';

interface VeoStudioProps {
    userPoints: number;
    onConsumePoints: (amount: number) => void;
}

export const VeoStudio: React.FC<VeoStudioProps> = ({ userPoints, onConsumePoints }) => {
  const [image, setImage] = useState<string | null>(null);
  const [rawImageBytes, setRawImageBytes] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [prompt, setPrompt] = useState('');
  
  // Initialize settings from local storage or defaults
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>(() => {
    const saved = localStorage.getItem('microfin_veo_ratio');
    return (saved === '16:9' || saved === '9:16') ? saved : '16:9';
  });
  
  const [resolution, setResolution] = useState<'720p' | '1080p'>(() => {
    const saved = localStorage.getItem('microfin_veo_resolution');
    return (saved === '720p' || saved === '1080p') ? saved : '720p';
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const COST_PER_VIDEO = 100;

  // Persist settings whenever they change
  useEffect(() => {
    localStorage.setItem('microfin_veo_ratio', aspectRatio);
  }, [aspectRatio]);

  useEffect(() => {
    localStorage.setItem('microfin_veo_resolution', resolution);
  }, [resolution]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImage(result);
        // Extract base64 part
        const base64 = result.split(',')[1];
        setRawImageBytes(base64);
        setMimeType(file.type);
        setGeneratedVideoUrl(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImage(null);
    setRawImageBytes(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSurpriseMe = () => {
      const ideas = [
          "Modern office workspace with data holograms, cinematic",
          "Small bakery storefront with inviting warm lighting, slow motion",
          "Farmers market stall fresh vegetables, morning sunlight, 4k",
          "Construction site timelapse growing city, energetic",
          "Tailor shop detailed fabric texture sewing machine, closeup",
          "Abstract financial graph growing green arrows, 3d render",
          "Happy customer shaking hands with business owner, professional"
      ];
      setPrompt(ideas[Math.floor(Math.random() * ideas.length)]);
  };

  const generateVideo = async () => {
    // Validation
    if (!rawImageBytes && !prompt) {
        setError("Please upload an image or enter a prompt to generate a video.");
        return;
    }

    if (userPoints < COST_PER_VIDEO) {
        setError(`Insufficient marketing points. You need ${COST_PER_VIDEO} points.`);
        return;
    }

    setIsGenerating(true);
    setError(null);
    setStatusMessage('Checking API Key access...');

    try {
      // 1. Check/Request API Key
      // @ts-ignore - window.aistudio is injected by the environment
      if (window.aistudio && !await window.aistudio.hasSelectedApiKey()) {
        setStatusMessage('Waiting for API Key selection...');
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }

      // 2. Initialize Client with fresh key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

      setStatusMessage('Initializing Veo creative model...');

      // 3. Construct Request
      const request: any = {
        model: 'veo-3.1-fast-generate-preview',
        config: {
          numberOfVideos: 1,
          resolution: resolution,
          aspectRatio: aspectRatio
        }
      };

      if (rawImageBytes) {
          // Image-to-Video Mode
          request.image = {
              imageBytes: rawImageBytes,
              mimeType: mimeType,
          };
          request.prompt = prompt || 'Animate this image naturally';
      } else {
          // Text-to-Video Mode
          if (!prompt) throw new Error("A text prompt is required when no image is provided.");
          request.prompt = prompt;
      }

      // 4. Start Generation
      let operation = await ai.models.generateVideos(request);

      setStatusMessage('Veo is creating your marketing video... this may take a minute.');
      
      // 5. Poll for completion
      while (!operation.done) {
        await new Promise(resolve => setTimeout(() => resolve(null), 5000));
        // Using correct SDK method to poll operation status
        // @ts-ignore
        operation = await ai.operations.getVideosOperation({operation: operation});
        setStatusMessage('Rendering high-quality frames...');
      }

      if (operation.error) {
        const errorMessage = operation.error.message ? String(operation.error.message) : 'Generation failed';
        throw new Error(errorMessage);
      }

      // 6. Fetch Result
      const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (videoUri) {
        setStatusMessage('Finalizing download...');
        const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setGeneratedVideoUrl(url);
        
        // Deduct Points only on success
        onConsumePoints(COST_PER_VIDEO);
      } else {
        throw new Error('No video URI returned from API');
      }

    } catch (err: any) {
      console.error("Veo Generation Error:", err);
      setError(err.message || "Failed to generate video. Please try again.");
      if (err.message && typeof err.message === 'string' && err.message.includes('Requested entity was not found')) {
          // @ts-ignore
          if (window.aistudio) await window.aistudio.openSelectKey();
      }
    } finally {
      setIsGenerating(false);
      setStatusMessage('');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header>
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Film className="w-8 h-8 text-indigo-600" />
            Veo Marketing Studio
        </h2>
        <p className="text-slate-500">
             Create stunning video content for your business or agency using AI. Upload product photos or describe your vision.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                
                {/* Points Balance Indicator */}
                <div className="flex justify-between items-center mb-4 p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                    <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600" />
                        <span className="text-xs font-bold text-indigo-800">Studio Credits</span>
                    </div>
                    <div className="text-right">
                         <span className={`text-sm font-bold ${userPoints < COST_PER_VIDEO ? 'text-red-500' : 'text-indigo-900'}`}>{userPoints} Pts</span>
                    </div>
                </div>

                <div 
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors relative ${image ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50'}`}
                    onClick={() => !image && fileInputRef.current?.click()}
                >
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileSelect} 
                        accept="image/*" 
                        className="hidden" 
                    />
                    
                    {image ? (
                        <div className="relative group">
                             <img src={image} alt="Preview" className="w-full h-48 object-cover rounded-lg shadow-sm" />
                             <button 
                                onClick={clearImage}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md z-10"
                                title="Remove Image"
                             >
                                 <X className="w-4 h-4" />
                             </button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-slate-400">
                            <ImageIcon className="w-10 h-10 mb-3 text-slate-300" />
                            <p className="font-medium text-slate-600">Upload Asset (Optional)</p>
                            <p className="text-xs mt-1 text-slate-400">Product shot, storefront, or logo</p>
                        </div>
                    )}
                </div>

                <div className="mt-6 space-y-5">
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-slate-700">Creative Brief (Prompt)</label>
                            <button 
                                onClick={handleSurpriseMe}
                                className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                            >
                                <Sparkles className="w-3 h-3" /> Auto-Generate Idea
                            </button>
                        </div>
                        <textarea 
                            className="w-full p-3 bg-white text-slate-900 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none placeholder:text-slate-400"
                            rows={3}
                            placeholder={image ? "Describe how to animate your asset (e.g., 'Slow pan, warm lighting')..." : "Describe the video you want to create for your campaign..."}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Format</label>
                            <div className="flex flex-col gap-2">
                                <button 
                                    onClick={() => setAspectRatio('16:9')}
                                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${aspectRatio === '16:9' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600'}`}
                                >
                                    Landscape (Web)
                                </button>
                                <button 
                                    onClick={() => setAspectRatio('9:16')}
                                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${aspectRatio === '9:16' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600'}`}
                                >
                                    Portrait (Social)
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Quality</label>
                            <div className="flex flex-col gap-2">
                                <button 
                                    onClick={() => setResolution('720p')}
                                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${resolution === '720p' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600'}`}
                                >
                                    HD (720p)
                                </button>
                                <button 
                                    onClick={() => setResolution('1080p')}
                                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${resolution === '1080p' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600'}`}
                                >
                                    FHD (1080p)
                                </button>
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={generateVideo}
                        disabled={(!image && !prompt) || isGenerating || userPoints < COST_PER_VIDEO}
                        className={`w-full py-3 rounded-xl font-medium shadow-lg transition-all flex items-center justify-center gap-2 ${
                            userPoints < COST_PER_VIDEO 
                            ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'
                        }`}
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Rendering...
                            </>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Film className="w-5 h-5" />
                                <span>Create Video</span>
                                <span className="bg-indigo-800/30 px-2 py-0.5 rounded text-xs font-bold text-indigo-100 border border-indigo-500/30">
                                    -{COST_PER_VIDEO} Pts
                                </span>
                            </div>
                        )}
                    </button>
                    {userPoints < COST_PER_VIDEO && (
                        <p className="text-xs text-center text-red-500">Insufficient points for video generation.</p>
                    )}
                </div>
            </div>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 h-full min-h-[600px] flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div className="flex items-center gap-2 text-slate-700">
                        <MonitorPlay className="w-5 h-5 text-indigo-500" />
                        <h3 className="font-semibold">Preview Monitor</h3>
                    </div>
                    {generatedVideoUrl && (
                        <a href={generatedVideoUrl} download="veo-generation.mp4" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center gap-1">
                            Download MP4
                        </a>
                    )}
                </div>
                
                <div className="flex-1 flex items-center justify-center bg-slate-50 p-8">
                    {isGenerating ? (
                        <div className="text-center max-w-sm animate-in fade-in duration-500">
                            <div className="w-20 h-20 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-6"></div>
                            <h4 className="text-xl font-bold text-slate-800 mb-2">Creating Content</h4>
                            <p className="text-slate-500 leading-relaxed">{statusMessage}</p>
                        </div>
                    ) : error ? (
                        <div className="text-center text-red-600 max-w-sm p-6 bg-red-50 rounded-xl border border-red-100">
                            <AlertCircle className="w-10 h-10 mx-auto mb-3" />
                            <p className="font-semibold mb-1">Generation Failed</p>
                            <p className="text-sm opacity-90">{error}</p>
                        </div>
                    ) : generatedVideoUrl ? (
                        <div className="relative w-full h-full flex items-center justify-center bg-black rounded-lg overflow-hidden shadow-2xl">
                            <video 
                                src={generatedVideoUrl} 
                                controls 
                                autoPlay 
                                loop 
                                className="max-w-full max-h-[600px]"
                            />
                        </div>
                    ) : (
                        <div className="text-center text-slate-300">
                            <div className="w-24 h-24 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                                <Play className="w-10 h-10 ml-1 text-slate-300" />
                            </div>
                            <p className="text-lg font-medium text-slate-400">Ready to Create</p>
                            <p className="text-sm">Configure your video settings to begin</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
