import React, { useState, useEffect } from 'react';
import { Bell, X, Check, Info, AlertCircle, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../config';

export default function NotificationPanel({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && user?.uid) {
      fetchNotifications();
    }
  }, [isOpen, user?.uid]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/${user?.uid}`);
      const data = await res.json();
      if (data.success && data.notifications.length > 0) {
        setNotifications(data.notifications);
      } else {
        // Demo notifications for fallback
        setNotifications([
          {
            _id: 'notif-1',
            title: 'New Job Match!',
            message: 'A Senior Frontend Developer role at InnovateAI matches 96% of your profile.',
            type: 'Job Match',
            isRead: false,
            createdAt: new Date().toISOString()
          },
          {
            _id: 'notif-2',
            title: 'Assessment Complete',
            message: 'You scored in the top 5% for the AI Interface Patterns challenge.',
            type: 'Assessment Result',
            isRead: true,
            createdAt: new Date(Date.now() - 3600000).toISOString()
          }
        ]);
      }
    } catch (e) {
      console.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    // Local update
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose}></div>
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        className="w-full max-w-md bg-surface-container-lowest h-full shadow-2xl relative flex flex-col border-l border-outline-variant"
      >
        <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 text-primary rounded-lg">
                 <Bell size={20} />
              </div>
              <h2 className="text-xl font-bold text-primary">Notifications</h2>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-surface-container rounded-full transition-colors">
              <X size={20} />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
           {loading ? (
             <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
             </div>
           ) : notifications.length > 0 ? (
             notifications.map((n) => (
               <div 
                 key={n._id} 
                 onClick={() => markAsRead(n._id)}
                 className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                   n.isRead ? 'bg-surface border-outline-variant/30 opacity-70' : 'bg-surface-container border-primary/20 shadow-sm'
                 }`}
               >
                  <div className="flex gap-4">
                     <div className={`p-2 rounded-xl h-fit ${
                       n.type === 'Job Match' ? 'bg-secondary/10 text-secondary' :
                       n.type === 'Application Status' ? 'bg-green-100 text-green-600' :
                       'bg-primary/10 text-primary'
                     }`}>
                        {n.type === 'Job Match' ? <Briefcase size={18} /> : 
                         n.type === 'Application Status' ? <Check size={18} /> : 
                         <Info size={18} />}
                     </div>
                     <div className="space-y-1">
                        <h4 className="font-bold text-primary text-sm">{n.title}</h4>
                        <p className="text-xs text-on-surface-variant leading-relaxed">{n.message}</p>
                        <p className="text-[10px] text-outline pt-2">{new Date(n.createdAt).toLocaleTimeString()}</p>
                     </div>
                  </div>
               </div>
             ))
           ) : (
             <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                <Bell size={48} className="mb-4" />
                <p className="font-bold">No notifications yet</p>
                <p className="text-xs">We'll alert you when there's an update.</p>
             </div>
           )}
        </div>

        <div className="p-6 border-t border-outline-variant bg-surface-container-low flex justify-between items-center">
           <button className="text-sm font-bold text-primary hover:underline">Mark all as read</button>
           <Link to="/notifications" onClick={onClose} className="text-sm font-bold text-secondary hover:underline">View All</Link>
        </div>
      </motion.div>
    </div>
  );
}
