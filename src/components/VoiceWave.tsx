import React from 'react';
import { motion } from 'motion/react';

interface VoiceWaveProps {
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
}

export default function VoiceWave({ isListening, isSpeaking, isProcessing }: VoiceWaveProps) {
  const bars = Array.from({ length: 12 });

  return (
    <div className="flex items-center justify-center space-x-1.5 h-32">
      {bars.map((_, i) => (
        <motion.div
          key={i}
          className={`w-1.5 rounded-full ${
            isSpeaking ? 'bg-indigo-500' : isListening ? 'bg-emerald-500' : isProcessing ? 'bg-amber-500' : 'bg-slate-300'
          }`}
          initial={{ height: 10 }}
          animate={{
            height: isSpeaking || isListening 
              ? [10, Math.random() * 60 + 20, 10] 
              : isProcessing ? [10, 30, 10] : 10
          }}
          transition={{
            repeat: Infinity,
            duration: 0.6,
            delay: i * 0.05,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
}
