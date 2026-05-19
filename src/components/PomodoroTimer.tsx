import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, RotateCcw, Coffee, BookOpen } from 'lucide-react';

export const PomodoroTimer: React.FC = () => {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    let interval: any;

    if (isActive) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            setIsActive(false);
            const nextMode = !isBreak;
            setIsBreak(nextMode);
            setMinutes(nextMode ? 5 : 25);
            setSeconds(0);
            
            // Notification / Vibrate
            if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
            
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, seconds, minutes, isBreak]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setMinutes(25);
    setSeconds(0);
  };

  return (
    <div className="bento-card p-6 flex items-center justify-between group overflow-hidden relative">
      <div className="relative z-10">
        <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest mb-1 text-gray-500">
          {isBreak ? (
            <>
              <Coffee className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Rest Mode</span>
            </>
          ) : (
            <>
              <BookOpen className="w-3 h-3 text-blue-400" />
              <span>Deep Focus</span>
            </>
          )}
        </div>
        <div className="text-4xl font-mono font-bold text-white tabular-nums">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <div className="flex items-center space-x-3 relative z-10">
        <button 
          onClick={toggleTimer}
          className={`p-4 rounded-2xl transition-all active:scale-90 ${isActive ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' : 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'}`}
        >
          {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
        </button>
        <button 
          onClick={resetTimer}
          className="p-4 rounded-2xl bg-white/5 text-gray-500 hover:text-white hover:bg-white/10 transition-all active:scale-90"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      {/* Progress background */}
      <motion.div 
        className={`absolute bottom-0 left-0 h-1 transition-all duration-1000 ${isBreak ? 'bg-emerald-500' : 'bg-blue-600'}`}
        initial={{ width: '0%' }}
        animate={{ width: `${(( (isBreak ? 5 : 25) * 60 - (minutes * 60 + seconds) ) / ( (isBreak ? 5 : 25) * 60 )) * 100}%` }}
      />
    </div>
  );
};
