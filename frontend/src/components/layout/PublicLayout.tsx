import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Pill } from 'lucide-react';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-mesh flex flex-col">
      <header className="p-6 flex justify-between items-center absolute top-0 w-full">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-teal-500 to-teal-700 shadow-lg">
            <Pill className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl dark:text-white">PharmaLink</span>
        </div>
        <LanguageSwitcher />
      </header>
      <main className="flex-1 flex items-center justify-center p-6">
        <Outlet />
      </main>
    </div>
  );
};
