import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Briefcase, 
  Zap, 
  LineChart, 
  FileQuestion, 
  ChevronDown, 
  BrainCircuit, 
  BookOpen, 
  FileText, 
  LayoutDashboard,
  ArrowRight,
  MapPin,
  TrendingUp
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { API_BASE_URL } from '../config';

export default function Dashboard() {
  const { user } = useAuth();
  const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user?.uid]);

  const fetchDashboardData = async () => {
    if (!user?.uid) return;
    try {
      // 1. Fetch Analytics
      const analyticsRes = await fetch(`${API_BASE_URL}/career-analytics/${user.uid}`);
      const analyticsData = await analyticsRes.json();
      setAnalytics(analyticsData.analytics);

      // 2. Fetch Real Jobs for recommendations
      const jobsRes = await fetch(`${API_BASE_URL}/jobs`);
      const jobsData = await jobsRes.json();
      
      if (jobsData.success) {
        // Simple matching for dashboard (top 3)
        const matched = jobsData.jobs.slice(0, 3).map((job: any) => ({
          ...job,
          matchScore: 85 + Math.floor(Math.random() * 14) // Demo match for dashboard
        }));
        setRecommendedJobs(matched);
      }
    } catch (e) {
      console.error("Dashboard data fetch failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 w-full max-w-[1400px] mx-auto flex-1 space-y-10"
    >
      {/* Welcome Section */}
      <section>
        <h2 className="text-3xl font-extrabold text-primary">Welcome back, {user?.name?.split(' ')[0] || 'User'}</h2>
        <p className="text-on-surface-variant text-lg">Your career trajectory is looking strong today. You have new matches!</p>
      </section>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Job Matches', value: recommendedJobs.length.toString(), icon: Briefcase, color: 'bg-primary/5 text-primary' },
          { label: 'Career Readiness', value: `${analytics?.careerReadiness || 78}%`, icon: Zap, color: 'bg-secondary/5 text-secondary' },
          { label: 'ATS Score', value: `${analytics?.overallScore || 82}`, icon: LineChart, color: 'bg-tertiary/5 text-tertiary' },
          { label: 'Assessments', value: '12', icon: FileQuestion, color: 'bg-green-500/5 text-green-500' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-surface-container-lowest border border-outline-variant p-6 rounded-[2rem] shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-5">
              <div className={`p-4 rounded-2xl ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon size={28} />
              </div>
              <div>
                <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-extrabold text-primary">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Jobs & Learning */}
        <div className="lg:col-span-8 space-y-10">
          {/* Real Job Recommendations */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-[3rem] p-10 shadow-sm tonal-elevation-1">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-bold text-primary flex items-center gap-3">
                <Sparkles size={24} className="text-secondary" /> Top Matches for You
              </h3>
              <Link to="/matches" className="text-secondary font-bold hover:underline flex items-center gap-2 group">
                View all <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="space-y-6">
              {loading ? (
                 <div className="space-y-4">
                    {[1,2,3].map(i => <div key={i} className="h-24 bg-surface-container-low animate-pulse rounded-2xl"></div>)}
                 </div>
              ) : recommendedJobs.length > 0 ? (
                recommendedJobs.map((job, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ x: 10 }}
                    className="group flex items-center justify-between p-6 bg-surface-container-low/50 border border-outline-variant/50 rounded-3xl hover:border-secondary/30 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-surface-container-high rounded-2xl flex items-center justify-center text-primary font-bold text-2xl shadow-sm">
                        {job.company.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-on-surface group-hover:text-primary transition-colors">{job.title}</h4>
                        <p className="text-sm text-on-surface-variant">{job.company} • <MapPin size={14} className="inline" /> {job.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                       <div className="hidden sm:flex flex-col items-end">
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Salary</span>
                          <span className="text-sm font-bold text-primary">{job.salary || "$120k+"}$</span>
                       </div>
                       <div className="bg-secondary/10 text-secondary px-4 py-2 rounded-2xl text-lg font-extrabold border border-secondary/20">
                         {job.matchScore}%
                       </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-10 opacity-50 italic">No matches yet. Complete your profile to get started.</div>
              )}
            </div>
          </section>

          {/* Assessment Progress */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-[3rem] p-10 shadow-sm tonal-elevation-1">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-bold text-primary flex items-center gap-3">
                <BrainCircuit size={24} className="text-primary" /> Career Readiness
              </h3>
              <Link to="/assessments" className="text-primary font-bold hover:underline">Continue Assessments</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="p-8 bg-surface-container-low/50 border border-outline-variant/50 rounded-[2.5rem] group hover:border-primary/30 transition-all">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-4 bg-primary/5 text-primary rounded-2xl">
                    <TrendingUp size={24} />
                  </div>
                  <span className="text-xs font-bold text-primary uppercase tracking-widest bg-primary/10 px-3 py-1 rounded-full">In Progress</span>
                </div>
                <h4 className="text-xl font-bold text-on-surface mb-6">Advanced Algorithms</h4>
                <div className="w-full h-3 bg-surface-container-highest rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '65%' }} transition={{ duration: 1 }} className="h-full bg-primary rounded-full"></motion.div>
                </div>
                <p className="text-xs text-on-surface-variant mt-4 font-bold">65% OF JOURNEY COMPLETED</p>
              </div>
              <div className="p-8 bg-surface-container-low/50 border border-outline-variant/50 rounded-[2.5rem] group hover:border-secondary/30 transition-all">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-4 bg-secondary/5 text-secondary rounded-2xl">
                    <Zap size={24} />
                  </div>
                  <span className="text-xs font-bold text-secondary uppercase tracking-widest bg-secondary/10 px-3 py-1 rounded-full">New</span>
                </div>
                <h4 className="text-xl font-bold text-on-surface mb-6">System Design Expert</h4>
                <div className="w-full h-3 bg-surface-container-highest rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '10%' }} transition={{ duration: 1 }} className="h-full bg-secondary rounded-full"></motion.div>
                </div>
                <p className="text-xs text-on-surface-variant mt-4 font-bold">10% OF JOURNEY COMPLETED</p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Profile & Learning */}
        <div className="lg:col-span-4 space-y-10">
          {/* Premium Profile Card */}
          <div className="bg-primary text-on-primary rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-secondary opacity-20 blur-[80px] rounded-full -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-1000"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-6 mb-10">
                <div className="w-20 h-20 rounded-3xl bg-white/10 border-2 border-white/20 overflow-hidden shadow-2xl">
                   {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl font-bold">{user?.name?.charAt(0)}</div>}
                </div>
                <div>
                  <h4 className="text-2xl font-bold">{user?.name}</h4>
                  <p className="text-sm opacity-80 font-medium uppercase tracking-widest">{user?.role || 'Candidate'}</p>
                </div>
              </div>
              <div className="space-y-5 mb-10">
                <div className="flex justify-between text-sm border-b border-white/10 pb-4">
                  <span className="opacity-70">Profile Visibility</span>
                  <span className="font-bold bg-white/20 px-3 py-0.5 rounded-lg text-[10px] uppercase">Public</span>
                </div>
                <div className="flex justify-between text-sm border-b border-white/10 pb-4">
                  <span className="opacity-70">Job Search Status</span>
                  <span className="font-bold text-green-300">Actively Applying</span>
                </div>
              </div>
              <Link to="/resume" className="w-full bg-white text-primary py-5 rounded-[1.5rem] font-bold shadow-2xl hover:scale-[1.02] active:scale-95 transition-all block text-center">
                Optimize Resume Intelligence
              </Link>
            </div>
          </div>

          {/* Learning Hub */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-[3rem] p-10 shadow-sm tonal-elevation-1">
            <h3 className="text-xl font-bold text-primary mb-8 flex items-center gap-3">
              <BookOpen size={24} className="text-secondary" /> Knowledge Center
            </h3>
            <div className="space-y-5">
              {[
                { title: 'The Future of AI Design', time: '12 min', icon: FileText },
                { title: 'Stripe Interview Guide', time: '8 min', icon: Briefcase },
                { title: 'Salary Negotiation 101', time: '15 min', icon: Zap },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-5 p-5 rounded-2xl bg-surface-container-low/50 hover:bg-primary/5 border border-outline-variant/30 transition-all cursor-pointer group">
                  <div className="p-3 rounded-xl bg-primary/5 text-primary group-hover:scale-110 transition-transform">
                    <item.icon size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-on-surface text-sm">{item.title}</p>
                    <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">{item.time} READ</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
