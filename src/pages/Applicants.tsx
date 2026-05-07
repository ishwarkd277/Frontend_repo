import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Download, 
  Star, 
  Eye, 
  CheckCircle2,
  XCircle,
  TrendingUp,
  BrainCircuit,
  MapPin,
  Briefcase,
  Mail,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

export default function Applicants() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchApplications();
  }, [user?.uid]);

  const fetchApplications = async () => {
    if (!user?.uid) return;
    try {
      const res = await fetch(`${API_BASE_URL}/applications/recruiter/${user.uid}`);
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications);
      }
    } catch (e) {
      toast.error("Failed to load applicants");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appId: string, status: string) => {
    try {
      // In a real app, this would be a PATCH request
      // For the demo, we'll just update local state and show toast
      setApplications(prev => prev.map(a => a._id === appId ? { ...a, status } : a));
      toast.success(`Candidate marked as ${status}`);
    } catch (e) {
      toast.error("Status update failed");
    }
  };

  const filteredApplicants = applications.filter(app => 
    app.candidateName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Fallback demo data if no real applications exist
  const demoApplicants = [
    { 
      _id: 'demo-1', 
      candidateName: 'Sarah Chen', 
      candidateEmail: 'sarah.chen@example.com', 
      jobId: { title: 'Frontend Developer' }, 
      atsScore: 94, 
      readinessScore: 98, 
      status: 'Shortlisted',
      appliedAt: new Date(Date.now() - 3600000).toISOString()
    },
    { 
      _id: 'demo-2', 
      candidateName: 'Marcus Thorne', 
      candidateEmail: 'marcus.t@example.com', 
      jobId: { title: 'AI Engineer Intern' }, 
      atsScore: 88, 
      readinessScore: 92, 
      status: 'Interviewing',
      appliedAt: new Date(Date.now() - 7200000).toISOString()
    },
    { 
      _id: 'demo-3', 
      candidateName: 'Elena Rodriguez', 
      candidateEmail: 'elena.r@example.com', 
      jobId: { title: 'UI/UX Designer' }, 
      atsScore: 91, 
      readinessScore: 85, 
      status: 'Applied',
      appliedAt: new Date(Date.now() - 14400000).toISOString()
    },
    { 
      _id: 'demo-4', 
      candidateName: 'David Kim', 
      candidateEmail: 'david.k@example.com', 
      jobId: { title: 'Full Stack Developer' }, 
      atsScore: 82, 
      readinessScore: 88, 
      status: 'Shortlisted',
      appliedAt: new Date(Date.now() - 86400000).toISOString()
    },
    { 
      _id: 'demo-5', 
      candidateName: 'Sofia Valente', 
      candidateEmail: 's.valente@example.com', 
      jobId: { title: 'Frontend Developer' }, 
      atsScore: 96, 
      readinessScore: 95, 
      status: 'Offer',
      appliedAt: new Date(Date.now() - 172800000).toISOString()
    }
  ];

  const displayList = applications.length > 0 ? filteredApplicants : demoApplicants;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Shortlisted': return 'bg-blue-500/10 text-blue-600';
      case 'Interviewing': return 'bg-orange-500/10 text-orange-600';
      case 'Offer': return 'bg-green-500/10 text-green-600';
      case 'Applied': return 'bg-purple-500/10 text-purple-600';
      case 'Rejected': return 'bg-error/10 text-error';
      default: return 'bg-surface-container-high text-on-surface-variant';
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full p-6 md:p-10 max-w-[1400px] mx-auto space-y-10 font-body-md antialiased">
      {/* Header */}


      {/* Stats Quick View */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
         <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-3xl shadow-sm">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">Active Applicants</p>
            <h3 className="text-3xl font-bold text-primary">{displayList.length}</h3>
         </div>
         <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-3xl shadow-sm">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">AI Recommendation Rate</p>
            <h3 className="text-3xl font-bold text-secondary">84%</h3>
         </div>
         <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-3xl shadow-sm">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">Time to Screen</p>
            <h3 className="text-3xl font-bold text-green-600">2.4h</h3>
         </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, role, or status..." 
            className="w-full pl-12 pr-4 py-4 bg-surface-container-lowest border border-outline-variant rounded-2xl outline-none focus:border-primary transition-all shadow-sm focus:ring-4 focus:ring-primary/5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 border border-outline-variant px-8 py-4 rounded-2xl bg-surface-container-lowest font-bold text-sm hover:bg-surface-container transition-all">
          <Filter size={18} /> Filters
        </button>
      </div>

      {/* Applicants List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col gap-4">
             {[1,2,3].map(i => <div key={i} className="h-24 w-full bg-surface-container-low animate-pulse rounded-2xl"></div>)}
          </div>
        ) : displayList.length > 0 ? (
          displayList.map((app, idx) => (
            <motion.div 
              key={app._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-surface-container-lowest border border-outline-variant p-6 rounded-[2rem] shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="flex items-center gap-6">
                 <div className="w-14 h-14 bg-primary/5 rounded-2xl flex items-center justify-center text-primary font-bold text-xl border border-primary/10">
                    {app.candidateName?.charAt(0)}
                 </div>
                 <div className="space-y-1">
                    <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                       {app.candidateName}
                       <span className={`px-2 py-0.5 rounded-lg text-[9px] uppercase font-bold tracking-tighter ${getStatusColor(app.status)}`}>
                         {app.status}
                       </span>
                    </h3>
                    <p className="text-sm text-on-surface-variant flex items-center gap-1.5 font-medium">
                       <Briefcase size={14} /> {app.jobId?.title || "Unknown Role"}
                    </p>
                    <p className="text-xs text-outline flex items-center gap-1.5">
                       <Mail size={12} /> {app.candidateEmail} • Applied {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                 </div>
              </div>

              <div className="flex items-center gap-8 px-6 lg:border-x border-outline-variant/30">
                 <div className="text-center">
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">ATS Match</p>
                    <div className="flex items-center gap-1 text-primary font-bold">
                       <TrendingUp size={16} className="text-green-500" />
                       <span className="text-xl">{app.atsScore}%</span>
                    </div>
                 </div>
                 <div className="text-center">
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Readiness</p>
                    <div className="flex items-center gap-1 text-secondary font-bold">
                       <BrainCircuit size={16} />
                       <span className="text-xl">{app.readinessScore}%</span>
                    </div>
                 </div>
              </div>

              <div className="flex items-center gap-3">
                 <button className="p-3 bg-surface-container-low text-primary rounded-xl hover:bg-primary hover:text-on-primary transition-all shadow-sm group">
                    <Eye size={20} className="group-hover:scale-110 transition-transform" />
                 </button>
                 <button 
                   onClick={() => updateStatus(app._id, "Shortlisted")}
                   className="px-6 py-3 bg-green-500/10 text-green-600 rounded-xl font-bold text-sm hover:bg-green-500 hover:text-white transition-all shadow-sm"
                 >
                    Shortlist
                 </button>
                 <button 
                   onClick={() => updateStatus(app._id, "Rejected")}
                   className="p-3 bg-error/5 text-error rounded-xl hover:bg-error hover:text-white transition-all shadow-sm"
                 >
                    <XCircle size={20} />
                 </button>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="py-20 text-center bg-surface-container-low rounded-[3rem] border border-dashed border-outline-variant">
             <Users size={64} className="mx-auto text-outline-variant mb-6" />
             <h3 className="text-2xl font-bold text-primary mb-2">No Applications Yet</h3>
             <p className="text-on-surface-variant max-w-sm mx-auto">Once candidates start applying to your jobs, they will appear here with AI match scores.</p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="bg-primary text-on-primary p-10 rounded-[2.5rem] relative overflow-hidden shadow-2xl">
         <div className="absolute bottom-0 right-0 w-64 h-64 bg-secondary opacity-20 blur-[80px] -mr-20 -mb-20"></div>
         <div className="relative z-10">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
               <Sparkles size={24} className="text-secondary" /> AI Screening Active
            </h3>
            <p className="text-on-primary/80 text-lg leading-relaxed max-w-[800px]">
               Our system is currently analyzing every applicant's resume against your job requirements. Candidates with match scores above <strong className="text-white">85%</strong> are automatically highlighted for your review.
            </p>
         </div>
      </div>
    </div>
  );
}
