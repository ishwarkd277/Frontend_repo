import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  FileQuestion, 
  LineChart, 
  Zap, 
  Settings, 
  HelpCircle, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Bell
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const candidateItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Job Matches', path: '/matches', icon: Briefcase },
    { name: 'My Resume', path: '/resume', icon: FileText },
    { name: 'Assessments', path: '/assessments', icon: FileQuestion },
    { name: 'Analytics', path: '/analytics', icon: LineChart },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ];

  const recruiterItems = [
    { name: 'Dashboard', path: '/recruiter', icon: LayoutDashboard },
    { name: 'Post Job', path: '/recruiter/post-job', icon: Zap },
    { name: 'Applicants', path: '/recruiter/applicants', icon: FileText },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ];

  const menuItems = user?.role === 'recruiter' ? recruiterItems : candidateItems;

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-[60] md:hidden p-2.5 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg text-primary active:scale-95 transition-all"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Backdrop for mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[50] md:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={`
        fixed left-0 top-0 bottom-0 z-[55] w-64 bg-surface-container-lowest border-r border-outline-variant shadow-sm flex flex-col transition-all duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-8">
          <Link to="/" className="font-h3 text-h3 font-bold text-primary tracking-tight block mb-10 hover:opacity-80 transition-opacity">
            CareerEdge
          </Link>

          {/* User Profile Summary */}
          <div className="flex items-center gap-3 mb-10 p-2 -ml-2 rounded-2xl bg-surface-container/30 border border-transparent hover:border-outline-variant transition-all cursor-default group">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-primary/10 shadow-sm group-hover:border-primary/30 transition-all">
                {user?.avatar ? (
                  <img alt="User" className="w-full h-full object-cover" src={user.avatar} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary text-on-primary font-bold text-lg">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-surface-container-lowest rounded-full shadow-sm"></div>
            </div>
            <div className="truncate">
              <h4 className="font-label-md text-on-surface leading-tight truncate">{user?.name || 'User'}</h4>
              <p className="font-body-sm text-on-surface-variant opacity-80 truncate capitalize">{user?.role || 'Professional'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 overflow-y-auto space-y-1.5 custom-scrollbar">
          {menuItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path} 
              className={`
                group relative flex items-center px-4 py-3 rounded-xl transition-all duration-300 font-label-md
                ${isActive(item.path) 
                  ? 'bg-primary text-on-primary shadow-lg shadow-primary/20 scale-[1.02]' 
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface active:scale-95'}
              `}
            >
              <item.icon 
                className={`mr-3 transition-transform duration-300 ${isActive(item.path) ? 'scale-110' : 'group-hover:scale-110'}`} 
                size={20} 
              />
              <span className="relative z-10">{item.name}</span>
              
              {/* Active Indicator Bar */}
              {isActive(item.path) && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute left-0 w-1 h-6 bg-secondary rounded-r-full"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="p-6 mt-auto border-t border-outline-variant bg-surface-container-lowest/50">

          
          <div className="space-y-1">
            <button className="w-full text-on-surface-variant flex items-center px-3 py-2.5 rounded-xl hover:bg-surface-container hover:text-on-surface transition-colors font-label-md active:scale-95">
              <Settings className="mr-3" size={18} />
              Settings
            </button>
            <button className="w-full text-on-surface-variant flex items-center px-3 py-2.5 rounded-xl hover:bg-surface-container hover:text-on-surface transition-colors font-label-md active:scale-95">
              <HelpCircle className="mr-3" size={18} />
              Support
            </button>
            <button 
              onClick={handleLogout}
              className="w-full text-error/80 flex items-center px-3 py-2.5 rounded-xl hover:bg-error/5 hover:text-error transition-colors font-label-md active:scale-95 mt-2"
            >
              <LogOut size={18} className="mr-3" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
