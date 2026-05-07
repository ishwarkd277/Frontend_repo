import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Briefcase, 
  User, 
  ArrowRight,
  Filter,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNotifications();
  }, [user?.uid]);

  const fetchNotifications = async () => {
    if (!user?.uid) return;
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/${user.uid}`);
      const data = await res.json();
      if (data.success && data.notifications.length > 0) {
        setNotifications(data.notifications);
      } else {
        // High-fidelity fallback for demo
        setNotifications([
          {
            _id: 'd1',
            title: 'Application Received',
            message: 'InnovateAI has received your application for the Senior Frontend Engineer role. You will be notified of any status changes.',
            type: 'Application Status',
            isRead: false,
            createdAt: new Date().toISOString()
          },
          {
            _id: 'd2',
            title: '96% Job Match Found!',
            message: 'A new role "AI Interaction Designer" at FutureScale matches 96% of your profile. Apply now to stay ahead.',
            type: 'Job Match',
            isRead: false,
            createdAt: new Date(Date.now() - 3600000).toISOString()
          },
          {
            _id: 'd3',
            title: 'Assessment Verified',
            message: 'Your "System Design Expert" assessment has been verified. A badge has been added to your profile.',
            type: 'Assessment Result',
            isRead: true,
            createdAt: new Date(Date.now() - 86400000).toISOString()
          },
          {
            _id: 'd4',
            title: 'Interview Request',
            message: 'Neural Systems would like to schedule an interview for the UI Engineer position.',
            type: 'Application Status',
            isRead: true,
            createdAt: new Date(Date.now() - 172800000).toISOString()
          }
        ]);
      }
    } catch (e) {
      console.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    toast.success("Notification marked as read");
  };

  const deleteNotif = (id: string) => {
    setNotifications(prev => prev.filter(n => n._id !== id));
    toast.success("Notification deleted");
  };

  const filteredNotifs = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'jobs') return n.type === 'Job Match';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'Job Match': return <Briefcase size={20} className="text-secondary" />;
      case 'Application Status': return <CheckCircle2 size={20} className="text-green-500" />;
      case 'Assessment Result': return <Zap size={20} className="text-orange-500" />;
      default: return <Bell size={20} className="text-primary" />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1000px] mx-auto px-6 md:px-10 py-10 w-full flex-1 font-body-md"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-extrabold text-primary flex items-center gap-3">
             <Bell size={32} className="text-secondary" /> Inbox & Alerts
          </h2>
          <p className="text-on-surface-variant text-lg">Stay updated with your job applications and AI matches.</p>
        </div>
        <div className="flex items-center gap-3 bg-surface-container-low p-2 rounded-2xl border border-outline-variant shadow-sm">
           <button 
             onClick={() => setFilter('all')}
             className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${filter === 'all' ? 'bg-primary text-on-primary shadow-lg' : 'hover:bg-surface-container text-on-surface-variant'}`}
           >
             All
           </button>
           <button 
             onClick={() => setFilter('unread')}
             className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${filter === 'unread' ? 'bg-primary text-on-primary shadow-lg' : 'hover:bg-surface-container text-on-surface-variant'}`}
           >
             Unread
           </button>
           <button 
             onClick={() => setFilter('jobs')}
             className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${filter === 'jobs' ? 'bg-primary text-on-primary shadow-lg' : 'hover:bg-surface-container text-on-surface-variant'}`}
           >
             Job Matches
           </button>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
             {[1,2,3].map(i => <div key={i} className="h-28 w-full bg-surface-container-low animate-pulse rounded-3xl"></div>)}
          </div>
        ) : filteredNotifs.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {filteredNotifs.map((n, idx) => (
              <motion.div 
                key={n._id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.05 }}
                className={`group p-6 rounded-[2.5rem] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                  n.isRead ? 'bg-surface border-outline-variant/30 opacity-70' : 'bg-surface-container-lowest border-primary/20 shadow-xl'
                }`}
              >
                <div className="flex gap-6 items-start">
                   <div className={`p-4 rounded-2xl h-fit ${
                     n.type === 'Job Match' ? 'bg-secondary/10' :
                     n.type === 'Application Status' ? 'bg-green-500/10' :
                     n.type === 'Assessment Result' ? 'bg-orange-500/10' :
                     'bg-primary/10'
                   }`}>
                      {getIcon(n.type)}
                   </div>
                   <div className="space-y-1">
                      <div className="flex items-center gap-3">
                         <h3 className="font-extrabold text-primary">{n.title}</h3>
                         {!n.isRead && <span className="w-2 h-2 bg-secondary rounded-full animate-pulse"></span>}
                      </div>
                      <p className="text-sm text-on-surface-variant leading-relaxed max-w-2xl">{n.message}</p>
                      <p className="text-[10px] font-bold text-outline uppercase tracking-widest pt-2 flex items-center gap-2">
                        <Clock size={12} /> {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString()}
                      </p>
                   </div>
                </div>

                <div className="flex items-center gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                   {!n.isRead && (
                     <button 
                       onClick={() => markRead(n._id)}
                       className="p-3 bg-green-500/10 text-green-600 rounded-xl hover:bg-green-500 hover:text-white transition-all shadow-sm"
                       title="Mark as read"
                     >
                       <Check size={20} />
                     </button>
                   )}
                   <button 
                     onClick={() => deleteNotif(n._id)}
                     className="p-3 bg-error/5 text-error rounded-xl hover:bg-error hover:text-white transition-all shadow-sm"
                     title="Delete"
                   >
                     <Trash2 size={20} />
                   </button>
                   {n.type === 'Job Match' && (
                     <Link 
                       to="/matches" 
                       className="p-3 bg-primary text-on-primary rounded-xl hover:scale-110 transition-all shadow-lg shadow-primary/20"
                     >
                        <ArrowRight size={20} />
                     </Link>
                   )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="py-24 text-center bg-surface-container-lowest border border-dashed border-outline-variant rounded-[3rem] opacity-60">
             <Bell size={64} className="mx-auto mb-6 text-outline" />
             <h3 className="text-2xl font-bold text-primary mb-2">No notifications found</h3>
             <p className="text-on-surface-variant">We'll let you know when something important happens.</p>
          </div>
        )}
      </div>

      <div className="mt-12 bg-primary text-on-primary p-10 rounded-[3rem] relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 w-64 h-64 bg-secondary opacity-20 blur-[100px] -mr-20 -mt-20"></div>
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div>
               <h3 className="text-2xl font-bold mb-3 flex items-center gap-2">
                  <Briefcase size={24} className="text-secondary" /> Direct Inbox
               </h3>
               <p className="text-on-primary/80 leading-relaxed text-lg max-w-[600px]">
                  All your applications, interview invites, and direct recruiter messages are now centralized. Stay on top of your hiring journey with real-time AI status tracking.
               </p>
            </div>
            <div className="flex gap-4">
               <div className="text-center px-6 py-4 bg-white/10 rounded-2xl border border-white/10">
                  <p className="text-3xl font-extrabold">12</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Applied</p>
               </div>
               <div className="text-center px-6 py-4 bg-white/10 rounded-2xl border border-white/10">
                  <p className="text-3xl font-extrabold text-green-300">3</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Interviews</p>
               </div>
            </div>
         </div>
      </div>
    </motion.div>
  );
}
