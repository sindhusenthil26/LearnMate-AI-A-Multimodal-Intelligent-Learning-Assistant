import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Mic, BookOpen, Upload, Settings } from 'lucide-react';
import { cn } from '../lib/utils';

export default function BottomNav() {
  const navItems = [
    { icon: Home, label: 'Home', path: '/dashboard' },
    { icon: Mic, label: 'NOVA', path: '/dashboard/nova' },
    { icon: BookOpen, label: 'Tutor', path: '/dashboard/tutor' },
    { icon: Upload, label: 'Upload', path: '/dashboard/upload' },
    { icon: Settings, label: 'More', path: '/dashboard/settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[#0D0D0D]/80 backdrop-blur-lg border-t border-white/5 flex items-center justify-around px-2 pb-safe z-50">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/dashboard'}
          className={({ isActive }) => cn(
            "flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300",
            isActive ? "text-blue-500 bg-white/5" : "text-gray-500 hover:text-gray-300"
          )}
        >
          <item.icon className="w-5 h-5 mb-1" />
          <span className="text-[9px] font-bold uppercase tracking-widest">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
