import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function Layout() {
  return (
    <div className="min-h-[100dvh] bg-bento-bg text-white flex flex-col overflow-x-hidden dot-pattern">
      <main className="flex-1 pb-24 md:pb-28">
        <div className="max-w-4xl mx-auto px-4 pt-6 h-full">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
