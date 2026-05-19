import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { LogOut, Globe, MessageSquare, BookOpen, Volume2, Shield, Trash2, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { useHistory } from '../contexts/HistoryContext';

export default function Settings() {
  const { profile, updateProfile, logout } = useAuth();
  const { history, deleteEntry } = useHistory();

  const purgeHistory = async () => {
    if (confirm("Are you sure you want to purge all your learning history? This cannot be undone.")) {
      for (const entry of history) {
        await deleteEntry(entry.id);
      }
    }
  };

  const languages = [
    { label: 'English', code: 'en-US' },
    { label: 'Tamil', code: 'ta-IN' },
    { label: 'Hindi', code: 'hi-IN' },
    { label: 'French', code: 'fr-FR' },
  ];

  const modes = ['Simple Explanation', 'Technical Mode', 'Beginner', 'Exam Preparation', 'Interview Preparation', 'Story Mode'];

  return (
    <div className="space-y-8 pb-12">
      <header>
        <h2 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Preferences</h2>
        <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Settings</h1>
        <p className="text-gray-500 font-medium tracking-tight">Personalize your LearnMate AI environment.</p>
      </header>

      <section className="space-y-4">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-2">Language & Voice</h3>
        <div className="bento-card divide-y divide-white/5">
          <div className="p-6 flex flex-col space-y-6">
            <div className="flex items-center space-x-4 text-white">
              <div className="w-10 h-10 bg-blue-600/10 text-blue-500 rounded-xl flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg">App Language</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => updateProfile({ language: lang.code })}
                  className={cn(
                    "py-4 px-4 rounded-xl text-xs font-bold border transition-all active:scale-95 uppercase tracking-widest",
                    profile?.language === lang.code 
                      ? "bg-blue-600 border-blue-500 text-white shadow-xl shadow-blue-900/20" 
                      : "bg-white/5 border-white/5 text-gray-500 hover:border-white/10"
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-emerald-600/10 text-emerald-500 rounded-xl flex items-center justify-center">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white">Voice Reply</p>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-0.5">Continuous Audio Feedback</p>
              </div>
            </div>
            <button 
              onClick={() => updateProfile({ voiceReply: !profile?.voiceReply })}
              className={cn(
                "w-14 h-7 rounded-full transition-colors relative flex items-center px-1 border border-white/10",
                profile?.voiceReply ? "bg-blue-600" : "bg-white/5"
              )}
            >
              <div className={cn(
                "w-5 h-5 bg-white rounded-full shadow-2xl transition-transform",
                profile?.voiceReply ? "translate-x-7" : "translate-x-0"
              )} />
            </button>
          </div>

          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-amber-600/10 text-amber-500 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white">Auto Listen</p>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-0.5">Hands-free Continuity</p>
              </div>
            </div>
            <button 
              onClick={() => updateProfile({ autoListen: !profile?.autoListen })}
              className={cn(
                "w-14 h-7 rounded-full transition-colors relative flex items-center px-1 border border-white/10",
                profile?.autoListen ? "bg-blue-600" : "bg-white/5"
              )}
            >
              <div className={cn(
                "w-5 h-5 bg-white rounded-full shadow-2xl transition-transform",
                profile?.autoListen ? "translate-x-7" : "translate-x-0"
              )} />
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-2">Knowledge Matrix</h3>
        <div className="bento-card p-6 space-y-6">
          <div className="flex items-center space-x-4 text-white">
            <div className="w-10 h-10 bg-indigo-600/10 text-indigo-500 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg">AI Tutor Mode</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {modes.map((mode) => (
              <button
                key={mode}
                onClick={() => updateProfile({ learningMode: mode })}
                className={cn(
                  "py-3 px-5 rounded-full text-[10px] font-bold border transition-all uppercase tracking-widest",
                  profile?.learningMode === mode 
                    ? "bg-white text-black border-white" 
                    : "bg-white/5 border-white/5 text-gray-500 hover:border-white/10"
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] px-2">Security</h3>
        <div className="bento-card divide-y divide-white/5 overflow-hidden">
          <button className="w-full p-6 flex items-center space-x-4 text-gray-400 hover:bg-white/[0.02] transition-colors">
            <Shield className="w-5 h-5" />
            <span className="font-bold text-xs uppercase tracking-widest">Privacy Controls</span>
          </button>
          <button 
            onClick={purgeHistory}
            className="w-full p-6 flex items-center space-x-4 text-amber-500 hover:bg-amber-500/5 transition-colors"
          >
            <Clock className="w-5 h-5" />
            <span className="font-bold text-xs uppercase tracking-widest text-left flex-1">Purge Learning History</span>
            <span className="text-[10px] opacity-60 font-bold">{history.length} entries</span>
          </button>
          <button className="w-full p-6 flex items-center space-x-4 text-rose-500 hover:bg-rose-500/5 transition-colors">
            <Trash2 className="w-5 h-5" />
            <span className="font-bold text-xs uppercase tracking-widest">Destruct Account</span>
          </button>
          <button 
            onClick={logout}
            className="w-full p-8 flex items-center justify-center space-x-3 bg-white text-black font-bold group hover:bg-gray-200 transition-colors uppercase tracking-[0.2em] text-sm"
          >
            <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            <span>Terminate Session</span>
          </button>
        </div>
      </section>

      <div className="text-center">
        <p className="text-[10px] text-gray-700 font-bold tracking-[0.4em] uppercase">LearnMate AI // Quantum Build // 1.0.0</p>
      </div>
    </div>
  );
}
