import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NovaProvider } from './contexts/NovaContext';
import { HistoryProvider } from './contexts/HistoryContext';

// Pages
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Nova from './pages/Nova';
import Tutor from './pages/Tutor';
import Upload from './pages/Upload';
import Quiz from './pages/Quiz';
import Settings from './pages/Settings';
import Layout from './components/Layout';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  if (!user) return <Navigate to="/welcome" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <HistoryProvider>
        <NovaProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/welcome" element={<Welcome />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              <Route path="/dashboard" element={<PrivateRoute><Layout /></PrivateRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="nova" element={<Nova />} />
                <Route path="tutor" element={<Tutor />} />
                <Route path="upload" element={<Upload />} />
                <Route path="quiz" element={<Quiz />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </BrowserRouter>
        </NovaProvider>
      </HistoryProvider>
    </AuthProvider>
  );
}
