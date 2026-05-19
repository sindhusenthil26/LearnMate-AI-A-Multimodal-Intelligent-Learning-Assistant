import React, { useEffect } from 'react';
import { useNova } from '../contexts/NovaContext';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Volume2, Square, RefreshCcw } from 'lucide-react';
import VoiceWave from '../components/VoiceWave';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';

export default function Nova() {
  const { 
    isListening, isSpeaking, isProcessing, currentTranscript, aiCaption, activeSession,
    startSession, stopSession, stopSpeaking, resetSession 
  } = useNova();

  useEffect(() => {
    // Cleanup on unmount
    return () => stopSession();
  }, []);

  return (
    <div className="fixed inset-0 bg-bento-bg text-white z-40 flex flex-col p-6 dot-pattern">
      <header className="flex items-center justify-between mb-auto">
        <div className="flex items-center space-x-3">
          <div className="status-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            {isProcessing ? 'Processing' : isSpeaking ? 'Transmitting' : isListening ? 'Listening' : 'System Idle'}
          </span>
        </div>
        <button 
          onClick={stopSession}
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-rose-500 hover:bg-rose-500/10 transition-all"
        >
          <Square className="w-4 h-4 fill-current" />
        </button>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center space-y-16">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full scale-150" />
          <motion.div
            animate={{ scale: isSpeaking ? [1, 1.1, 1] : 1 }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="relative"
          >
            <VoiceWave 
              isListening={isListening} 
              isSpeaking={isSpeaking} 
              isProcessing={isProcessing} 
            />
          </motion.div>
        </div>

        <div className="w-full text-center space-y-8 px-4 flex-1 overflow-hidden flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={aiCaption}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto w-full overflow-y-auto max-h-[60vh] px-4 custom-scrollbar"
            >
              <div className="text-xl md:text-2xl font-medium leading-relaxed text-white tracking-tight text-left prose prose-invert prose-p:leading-relaxed prose-headings:text-white prose-strong:text-blue-400">
                {aiCaption ? (
                  <ReactMarkdown>{aiCaption}</ReactMarkdown>
                ) : (
                  <h2 className="text-3xl font-bold text-center">Awaiting frequency...</h2>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="h-10 flex items-center justify-center">
            <p className="text-blue-400 font-bold uppercase tracking-[0.1em] text-[10px] opacity-60 max-w-xs line-clamp-2 italic">
              {currentTranscript && `"${currentTranscript}"`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-auto flex flex-col items-center space-y-10">
        <div className="flex items-center space-x-8">
          <button 
            onClick={stopSpeaking}
            className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 text-gray-600 hover:text-white transition-all active:scale-95 flex items-center justify-center"
            disabled={!isSpeaking}
          >
            <MicOff className="w-6 h-6" />
          </button>

          <button 
            onClick={activeSession ? stopSession : startSession}
            className={cn(
              "w-24 h-24 rounded-[2.5rem] flex items-center justify-center shadow-2xl transition-all active:scale-90 relative group overflow-hidden",
              activeSession ? "bg-rose-600 shadow-rose-900/40" : "bg-blue-600 shadow-blue-900/40"
            )}
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            {activeSession ? <Square className="w-10 h-10 fill-current" /> : <Mic className="w-10 h-10" />}
          </button>

          <button 
             onClick={resetSession}
             className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 text-blue-500/50 hover:text-blue-400 transition-all active:scale-95 flex items-center justify-center"
          >
            <RefreshCcw className="w-6 h-6" />
          </button>
        </div>

        <div className="flex items-center space-x-3 text-gray-700 text-[10px] font-bold uppercase tracking-[0.4em]">
          <Volume2 className="w-3 h-3" />
          <span>Bi-directional Audio Link</span>
        </div>
      </div>

      {/* Dynamic Aura */}
      <div className={cn(
        "fixed inset-0 -z-10 transition-colors duration-1000",
        isSpeaking ? "bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.15)_0%,_transparent_70%)]" :
        isListening ? "bg-[radial-gradient(circle_at_center,_rgba(16,185,129,0.1)_0%,_transparent_70%)]" :
        "bg-transparent"
      )} />
    </div>
  );
}
