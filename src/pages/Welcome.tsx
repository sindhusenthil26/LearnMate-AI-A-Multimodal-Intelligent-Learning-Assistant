import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles, Mic, BookOpen, Globe } from 'lucide-react';
import { signInWithPopup, signInAnonymously } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { cn } from '../lib/utils';

export default function Welcome() {
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
    }
  };

  const handleGuestLogin = async () => {
    try {
      await signInAnonymously(auth);
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
    }
  };

  const features = [
    { icon: Mic, text: "Continuous voice interaction with NOVA", color: "text-indigo-500" },
    { icon: Globe, text: "Multilingual learning (English, Tamil, Hindi, French)", color: "text-emerald-500" },
    { icon: BookOpen, text: "Smart AI Tutor & Note Analysis", color: "text-amber-500" },
  ];

  return (
    <div className="min-h-[100dvh] bg-bento-bg flex flex-col items-center justify-center p-6 dot-pattern">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md text-center"
      >
        <div className="inline-flex items-center justify-center p-4 mb-8 rounded-3xl bg-blue-600 text-white shadow-2xl shadow-blue-500/20 ring-4 ring-blue-500/10">
          <Sparkles className="w-10 h-10" />
        </div>
        
        <h1 className="text-5xl font-bold text-white mb-3 tracking-tighter">LearnMate AI</h1>
        <p className="text-gray-500 mb-12 font-bold uppercase tracking-[0.2em] text-xs">The Quantum Evolution of Learning</p>

        <div className="grid grid-cols-1 gap-4 mb-12">
          {features.map((f, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="bento-card flex items-center space-x-4 p-5 hover:bg-white/[0.02] text-left"
            >
              <div className={cn("p-2 rounded-xl bg-white/5", f.color)}>
                <f.icon className="w-6 h-6" />
              </div>
              <span className="text-sm text-gray-300 font-bold tracking-tight">{f.text}</span>
            </motion.div>
          ))}
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleGoogleLogin}
            className="w-full py-5 bg-white text-black font-bold rounded-2xl flex items-center justify-center space-x-3 transition-all active:scale-95 text-xs uppercase tracking-[0.2em]"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            <span>Engage with Google</span>
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="py-5 bg-[#1A1A1A] text-white font-bold rounded-2xl border border-white/10 hover:bg-[#252525] transition-all active:scale-95 text-xs uppercase tracking-[0.1em]"
            >
              Access
            </button>
            <button 
              onClick={() => navigate('/signup')}
              className="py-5 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-900/20 hover:bg-blue-500 transition-all active:scale-95 text-xs uppercase tracking-[0.1em]"
            >
              Initialize
            </button>
          </div>
          
          <button 
            onClick={handleGuestLogin}
            className="w-full py-4 text-gray-600 font-bold hover:text-gray-400 transition-colors text-[10px] uppercase tracking-[0.3em]"
          >
            Guest Protocol
          </button>
        </div>
      </motion.div>
    </div>
  );
}
