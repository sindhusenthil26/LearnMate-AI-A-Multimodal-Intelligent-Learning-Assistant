import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { Mail, Lock, User, ArrowLeft } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-bento-bg p-6 flex flex-col dot-pattern text-white">
      <button onClick={() => navigate('/welcome')} className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-colors mb-8">
        <ArrowLeft className="w-6 h-6" />
      </button>

      <div className="flex-1 max-w-md mx-auto w-full">
        <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">Initialize Identity</h2>
        <p className="text-gray-500 mb-10 font-medium uppercase tracking-widest text-[10px]">Establish your universal student record</p>

        {error && <div className="p-4 mb-6 bg-red-500/10 border border-red-500/50 text-red-500 rounded-xl text-xs font-bold uppercase tracking-widest">{error}</div>}

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="relative">
            <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
            <input 
              type="text" 
              placeholder="Full Name" 
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:outline-none focus:border-blue-500/50 transition-all font-bold placeholder:text-gray-700"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
            <input 
              type="email" 
              placeholder="Email" 
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:outline-none focus:border-blue-500/50 transition-all font-bold placeholder:text-gray-700"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:outline-none focus:border-blue-500/50 transition-all font-bold placeholder:text-gray-700"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            className="w-full py-5 bg-blue-600 text-white font-bold rounded-2xl shadow-2xl shadow-blue-900/20 hover:bg-blue-500 transition-all active:scale-95 text-xs uppercase tracking-[0.2em]"
          >
            Create Identity
          </button>
        </form>

        <p className="mt-10 text-center text-gray-500 text-[10px] font-bold uppercase tracking-widest">
          Existing Identity? <button onClick={() => navigate('/login')} className="text-blue-500 hover:text-blue-400">Initialize Access</button>
        </p>
      </div>
    </div>
  );
}
