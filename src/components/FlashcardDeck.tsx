import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, RotateCcw, Volume2 } from 'lucide-react';

interface Flashcard {
  front: string;
  back: string;
}

interface FlashcardDeckProps {
  cards: Flashcard[];
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState(0);

  const vibrate = () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  };

  const nextCard = () => {
    vibrate();
    setDirection(1);
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const prevCard = () => {
    vibrate();
    setDirection(-1);
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  if (!cards.length) return null;

  return (
    <div className="flex flex-col items-center space-y-6 py-8">
      <div className="relative w-full max-w-[320px] h-[400px] perspective-1000">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            initial={{ x: direction * 100, opacity: 0, rotateY: 0 }}
            animate={{ x: 0, opacity: 1, rotateY: isFlipped ? 180 : 0 }}
            exit={{ x: -direction * 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            onClick={() => setIsFlipped(!isFlipped)}
            className="relative w-full h-full cursor-pointer preserve-3d transition-transform duration-500"
          >
            {/* Front */}
            <div className={`absolute inset-0 backface-hidden bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-2xl border border-white/20 ${isFlipped ? 'hidden' : 'flex'}`}>
              <span className="text-blue-200 text-xs font-bold uppercase tracking-widest mb-4">Question / Concept</span>
              <p className="text-white text-xl font-medium leading-relaxed">
                {cards[currentIndex].front}
              </p>
              <div className="absolute bottom-6 text-blue-200/50 text-[10px] uppercase tracking-tighter">Tap to reveal answer</div>
            </div>

            {/* Back */}
            <div className={`absolute inset-0 backface-hidden bg-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-2xl border border-white/10 rotate-y-180 ${!isFlipped ? 'hidden' : 'flex'}`}>
              <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">Explanation</span>
              <p className="text-gray-200 text-lg leading-relaxed">
                {cards[currentIndex].back}
              </p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  speak(cards[currentIndex].back);
                }}
                className="mt-6 p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
              >
                <Volume2 className="w-5 h-5 text-emerald-400" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center space-x-8">
        <button onClick={prevCard} className="p-4 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all active:scale-95">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-gray-400 font-mono text-sm">
          {currentIndex + 1} / {cards.length}
        </div>
        <button onClick={nextCard} className="p-4 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all active:scale-95">
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
