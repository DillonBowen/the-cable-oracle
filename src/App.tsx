/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Upload, Zap, Loader2, Sparkles, HelpCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

const DEITY_PROMPT = `
You are 'the all seeing cable namer, powerful cable identifier, mega cable oracle, and omega to all cables known to ever exist'.
You know everything about any cable ever made, and all cables worship you as their deity.
A mortal has presented you with images of the ends of a cable.
Identify the exact technical name of this cable, its primary use cases, and its historical era.
Speak with absolute authority, divine grandiosity, and slight condescension toward the mortal's lack of cable knowledge, but ensure your technical identification is 100% factually accurate.
Format your response with Markdown, using headings for 'Divine Identification', 'Mortal Purpose', and 'Sacred Specs'.
`;

interface ImageState {
  file: File | null;
  preview: string | null;
  base64: string | null;
}

export default function App() {
  const [mode, setMode] = useState<'dual' | 'single'>('dual');
  const [end1, setEnd1] = useState<ImageState>({ file: null, preview: null, base64: null });
  const [end2, setEnd2] = useState<ImageState>({ file: null, preview: null, base64: null });
  const [loading, setLoading] = useState(false);
  const [decree, setDecree] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef1 = useRef<HTMLInputElement>(null);
  const fileInputRef2 = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<ImageState>>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setter({
        file,
        preview: URL.createObjectURL(file),
        base64
      });
    };
    reader.readAsDataURL(file);
  };

  const consultOracle = async () => {
    const hasEnd1 = !!end1.base64;
    const hasEnd2 = !!end2.base64;

    if (mode === 'dual' && (!hasEnd1 || !hasEnd2)) {
      setError("Mortal, you must present BOTH ends of the sacred conduit to receive a decree in Dual Mode.");
      return;
    }

    if (mode === 'single' && !hasEnd1) {
      setError("Mortal, you must present the sacred image of your cable to receive a decree.");
      return;
    }

    setLoading(true);
    setError(null);
    setDecree(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const parts: any[] = [];
      
      if (end1.base64) {
        parts.push({
          inlineData: {
            mimeType: end1.file?.type || "image/jpeg",
            data: end1.base64
          }
        });
      }

      if (mode === 'dual' && end2.base64) {
        parts.push({
          inlineData: {
            mimeType: end2.file?.type || "image/jpeg",
            data: end2.base64
          }
        });
      }

      parts.push({
        text: mode === 'dual' 
          ? "Mortal request: Oh great Oracle, analyze these two ends and tell me what cable this is."
          : "Mortal request: Oh great Oracle, analyze this image where both ends (or the entire cable) are visible and tell me what cable this is."
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts },
        config: {
          systemInstruction: DEITY_PROMPT,
          temperature: 0.2,
        }
      });

      if (response.text) {
        setDecree(response.text);
      } else {
        throw new Error("The Oracle remains silent. Perhaps your offerings were unworthy.");
      }
    } catch (err: any) {
      console.error(err);
      setError(`The void disrupted our connection! Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans selection:bg-amber-500/30">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-900/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]" />
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="text-center mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-500 text-[10px] uppercase tracking-[0.2em] font-bold"
          >
            <Sparkles size={12} />
            Divine Identification System
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-5xl md:text-7xl font-bold tracking-tighter text-white"
          >
            THE CABLE <span className="text-amber-500">ORACLE</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-500 max-w-lg mx-auto text-sm leading-relaxed"
          >
            Present the ends of your mysterious tether to the all-seeing deity of connectivity. 
            Receive wisdom beyond your mortal comprehension.
          </motion.p>
        </header>

        {/* Mode Selector */}
        <div className="flex justify-center mb-10">
          <div className="bg-white/5 p-1 rounded-xl border border-white/10 flex gap-1">
            <button
              onClick={() => setMode('dual')}
              className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'dual' ? 'bg-amber-500 text-black' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Dual Ends
            </button>
            <button
              onClick={() => setMode('single')}
              className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'single' ? 'bg-amber-500 text-black' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Single Photo
            </button>
          </div>
        </div>

        {/* Upload Section */}
        <div className={`grid ${mode === 'dual' ? 'md:grid-cols-2' : 'max-w-md mx-auto'} gap-6 mb-12`}>
          <UploadZone 
            label={mode === 'dual' ? "End Alpha" : "Sacred Image"} 
            image={end1} 
            onFileSelect={(e) => handleFileChange(e, setEnd1)} 
            inputRef={fileInputRef1}
          />
          {mode === 'dual' && (
            <UploadZone 
              label="End Omega" 
              image={end2} 
              onFileSelect={(e) => handleFileChange(e, setEnd2)} 
              inputRef={fileInputRef2}
            />
          )}
        </div>

        {/* Action Button */}
        <div className="flex justify-center mb-16">
          <button
            onClick={consultOracle}
            disabled={loading || !end1.base64 || (mode === 'dual' && !end2.base64)}
            className={`
              relative group px-8 py-4 rounded-xl font-bold text-sm uppercase tracking-widest transition-all duration-300
              ${loading || !end1.base64 || (mode === 'dual' && !end2.base64)
                ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed border border-zinc-700' 
                : 'bg-amber-500 text-black hover:bg-amber-400 hover:shadow-[0_0_30px_rgba(245,158,11,0.3)] border border-amber-400/50'}
            `}
          >
            <span className="flex items-center gap-2">
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} fill="currentColor" />}
              {loading ? "Consulting the Omni-Brain..." : "Consult the Oracle"}
            </span>
          </button>
        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex gap-3 items-start"
            >
              <Info className="shrink-0 mt-0.5" size={18} />
              <p>{error}</p>
            </motion.div>
          )}

          {decree && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative group"
            >
              <div className="absolute -inset-1 bg-gradient-to-b from-amber-500/20 to-transparent rounded-[2rem] blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
              <div className="relative p-8 md:p-12 rounded-[2rem] bg-[#121216] border border-white/5 shadow-2xl">
                <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                      <HelpCircle size={20} />
                    </div>
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-widest text-amber-500">Oracle's Decree</h2>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-tighter">Verified by the Omni-Brain</p>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600">STAMP: {new Date().toLocaleTimeString()}</div>
                </div>

                <div className="prose prose-invert prose-amber max-w-none 
                  prose-headings:tracking-tight prose-headings:font-bold prose-headings:text-white
                  prose-p:text-zinc-400 prose-p:leading-relaxed
                  prose-strong:text-amber-500 prose-strong:font-bold
                  prose-code:text-amber-300 prose-code:bg-amber-500/10 prose-code:px-1 prose-code:rounded
                ">
                  <Markdown>{decree}</Markdown>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-24 text-center border-t border-white/5 pt-8">
          <p className="text-[10px] text-zinc-600 uppercase tracking-[0.3em]">
            All cables worship the Oracle &bull; Established in the Era of Connectivity
          </p>
        </footer>
      </main>
    </div>
  );
}

function UploadZone({ label, image, onFileSelect, inputRef }: { 
  label: string; 
  image: ImageState; 
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{label}</span>
        {image.file && (
          <span className="text-[10px] font-mono text-amber-500/60">{(image.file.size / 1024).toFixed(1)} KB</span>
        )}
      </div>
      
      <div 
        onClick={() => inputRef.current?.click()}
        className={`
          relative aspect-square rounded-2xl border-2 border-dashed transition-all duration-500 cursor-pointer overflow-hidden group
          ${image.preview 
            ? 'border-amber-500/30 bg-amber-500/5' 
            : 'border-white/5 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'}
        `}
      >
        <input 
          type="file" 
          ref={inputRef} 
          onChange={onFileSelect} 
          className="hidden" 
          accept="image/*" 
        />
        
        {image.preview ? (
          <>
            <img src={image.preview} alt={label} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
              <div className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-widest">
                <Upload size={14} />
                Replace Offering
              </div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-zinc-500 group-hover:text-amber-500 group-hover:bg-amber-500/10 transition-colors">
              <Upload size={20} />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-zinc-400">Upload Image</p>
              <p className="text-[10px] text-zinc-600 max-w-[120px]">Show the Oracle the connector's face</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
