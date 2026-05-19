import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { useHistory } from '../contexts/HistoryContext';
import { Mic, BookOpen, Upload, Award, PlayCircle, Clock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PomodoroTimer } from '../components/PomodoroTimer';

export default function Dashboard() {
  const { profile } = useAuth();
  const { history, loading } = useHistory();
  const navigate = useNavigate();

  const getIcon = (type: string) => {
    switch (type) {
      case 'nova': return Mic;
      case 'tutor': return BookOpen;
      case 'upload': return Upload;
      case 'quiz': return Award;
      default: return Clock;
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const cards = [
    { 
      title: 'Voice Session', 
      desc: 'Talk freely with NOVA', 
      icon: Mic, 
      color: 'text-blue-500 bg-blue-500/10', 
      path: '/dashboard/nova',
      delay: 0.1
    },
    { 
      title: 'Study Tutor', 
      desc: 'Get detailed help', 
      icon: BookOpen, 
      color: 'text-emerald-500 bg-emerald-500/10', 
      path: '/dashboard/tutor',
      delay: 0.2
    },
    { 
      title: 'Analyze Notes', 
      desc: 'Fast summary & analysis', 
      icon: Upload, 
      color: 'text-amber-500 bg-amber-500/10', 
      path: '/dashboard/upload',
      delay: 0.3
    },
    { 
      title: 'Take a Quiz', 
      desc: 'Test your knowledge', 
      icon: Award, 
      color: 'text-rose-500 bg-rose-500/10', 
      path: '/dashboard/quiz',
      delay: 0.4
    },
  ];

  return (
    <div className="space-y-8 pb-12">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Overview</h2>
          <h1 className="text-4xl font-bold text-white tracking-tight">Hello, {profile?.displayName?.split(' ')[0] || 'Learner'}!</h1>
        </div>
        <button 
          onClick={() => navigate('/dashboard/settings')}
          className="w-12 h-12 rounded-full border border-white/10 overflow-hidden shadow-2xl ring-2 ring-blue-500/20"
        >
          <img src={profile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.uid}`} alt="User" />
        </button>
      </header>

      <section className="grid grid-cols-2 gap-4">
        {cards.map((card) => (
          <motion.button
            key={card.title}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: card.delay }}
            onClick={() => navigate(card.path)}
            className="bento-card p-6 flex flex-col items-start text-left h-48 hover:border-blue-500/30 hover:bg-white/[0.02] group"
          >
            <div className={`p-3 rounded-2xl ${card.color} mb-auto transition-transform group-hover:scale-110`}>
              <card.icon className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-bold text-white text-xl mb-1">{card.title}</h3>
              <p className="text-xs text-gray-500 font-medium">{card.desc}</p>
            </div>
          </motion.button>
        ))}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-lg font-bold text-white uppercase tracking-tight">Focus Zone</h3>
        </div>
        <PomodoroTimer />
      </section>

      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-lg font-bold text-white uppercase tracking-tight">Recent Sessions</h3>
          <button className="text-xs font-bold text-blue-500 uppercase tracking-widest">View All</button>
        </div>
        <div className="space-y-3">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Clock className="w-6 h-6 text-gray-700 animate-pulse" />
            </div>
          ) : history.length > 0 ? (
            history.slice(0, 5).map((entry) => {
              const Icon = getIcon(entry.type);
              return (
                <div 
                  key={entry.id} 
                  onClick={() => navigate(`/dashboard/${entry.type}`)}
                  className="bento-card p-4 flex items-center justify-between hover:bg-white/[0.02] cursor-pointer group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-blue-500 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{entry.title}</h4>
                      <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-0.5">
                        {entry.type} • {formatDate(entry.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-blue-600/10 flex items-center justify-center text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <PlayCircle className="w-6 h-6" />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bento-card p-8 text-center border-dashed">
              <p className="text-gray-600 text-xs font-bold uppercase tracking-widest">No activity yet. Start learning!</p>
            </div>
          )}
        </div>
      </section>

      <div className="bento-card p-6 flex flex-col justify-between h-40 bg-linear-to-br from-blue-600/20 to-transparent">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-2xl font-bold text-white mb-1">PRO Membership</h3>
            <p className="text-blue-300/60 text-xs font-medium">Unlock advanced voice models & unlimited data</p>
          </div>
          <Sparkles className="w-6 h-6 text-blue-400" />
        </div>
        <button className="w-full py-3 bg-white text-black font-bold rounded-xl text-xs uppercase tracking-widest transition-transform active:scale-95">Upgrade Account</button>
      </div>
    </div>
  );
}
