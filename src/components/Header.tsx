import React, { useState } from 'react';
import { Bell, Search, ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import NotificationPanel from './NotificationPanel';

interface HeaderProps {
  title?: string;
}

export default function Header({ title }: HeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md border-b border-outline-variant px-6 md:px-10 h-20 flex justify-between items-center w-full">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold text-primary hidden md:block">{title || "Dashboard"}</h1>
          <div className="relative flex items-center group">
            <Search className="absolute left-3 text-outline group-focus-within:text-primary transition-colors" size={18} />
            <input 
              className="pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-full text-sm w-48 sm:w-80 focus:ring-4 focus:ring-primary/5 focus:border-primary focus:outline-none transition-all" 
              placeholder="Search jobs, candidates..." 
              type="text"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <ThemeToggle />
          
          <button 
            onClick={() => setIsNotifOpen(true)}
            className="p-2.5 text-on-surface-variant hover:bg-surface-container rounded-xl relative transition-all"
          >
            <Bell size={22} />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-secondary border-2 border-surface rounded-full"></span>
          </button>

          <div className="h-6 w-px bg-outline-variant/50 hidden sm:block mx-2"></div>
          
          {/* Profile Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 border border-outline-variant hover:bg-surface-container px-2 py-1.5 rounded-xl transition-all bg-surface-container-lowest shadow-sm"
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <ChevronDown size={16} className={`text-on-surface-variant hidden sm:block transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)}></div>
                <div className="absolute right-0 top-full mt-3 w-64 bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-2xl py-3 animate-fade-in-up z-50">
                  <div className="px-5 py-3 border-b border-outline-variant/50 mb-2">
                    <p className="font-bold text-on-surface text-sm">{user?.name}</p>
                    <p className="text-[11px] text-on-surface-variant truncate font-medium uppercase tracking-wider">{user?.role}</p>
                  </div>
                  
                  <Link to="/settings" className="flex items-center gap-3 px-5 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors">
                    <Settings size={16} /> Account Settings
                  </Link>
                  
                  <div className="h-px bg-outline-variant/30 my-2 mx-5"></div>
                  
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-5 py-2.5 text-sm text-error hover:bg-error/5 transition-colors text-left font-bold">
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <NotificationPanel isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </>
  );
}
