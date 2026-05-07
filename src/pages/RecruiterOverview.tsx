import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Users, 
  Clock, 
  ArrowRight,
  Plus,
  Calendar,
  Sparkles,
  Search,
  Zap,
  TrendingUp
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { API_BASE_URL } from '../config';

export default function RecruiterOverview() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [realJobs, setRealJobs] = useState<any[]>([]);

  useEffect(() => {
    const fetchJobs = async () => {
      if (!user?.uid) return;
      try {
        const response = await fetch(`${API_BASE_URL}/jobs/recruiter/${user.uid}`);
        const data = await response.json();
        if (data.success) {
          setRealJobs(data.jobs);
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [user?.uid]);

  // Demo Jobs for fallback
  const demoJobs = [
    { 
      _id: 'demo-1', 
      title: 'Frontend Developer', 
      company: 'CareerEdge AI', 
      location: 'Remote', 
      skillsRequired: ['React', 'TypeScript', 'Tailwind'], 
      applicants: 24, 
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'Active',
      workType: 'Remote'
    },
    { 
      _id: 'demo-2', 
      title: 'AI Engineer Intern', 
      company: 'CareerEdge Technologies', 
      location: 'San Francisco, CA', 
      skillsRequired: ['Python', 'OpenAI', 'Node.js'], 
      applicants: 156, 
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'Active',
      workType: 'Hybrid'
    }
  ];

  const jobsToDisplay = realJobs.length > 0 ? realJobs : demoJobs;

  return (
    <div className="flex-1 flex flex-col w-full p-6 md:p-10 max-w-[1400px] mx-auto space-y-10 font-body-md antialiased">
      {/* Action Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h2 className="text-3xl font-extrabold text-primary">Recruiter Overview</h2>
           <p className="text-on-surface-variant text-lg">Manage your active job listings and track hiring progress.</p>
        </div>
        <Link to="/recruiter/post-job" className="bg-primary text-on-primary px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20">
          <Plus size={20} /> Post New Job
        </Link>
      </section>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Jobs', value: jobsToDisplay.length.toString(), icon: Briefcase, color: 'text-blue-500' },
          { label: 'Active Applicants', value: '184', icon: Users, color: 'text-purple-500' },
          { label: 'AI Match Rate', value: '86%', icon: Sparkles, color: 'text-orange-500' },
          { label: 'Time to Hire', value: '12d', icon: Zap, color: 'text-green-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-surface-container-lowest border border-outline-variant p-6 rounded-3xl shadow-sm">
             <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">{stat.label}</p>
             <div className="flex items-center justify-between">
                <h3 className="text-3xl font-extrabold text-primary">{stat.value}</h3>
                <stat.icon className={stat.color} size={24} />
             </div>
          </div>
        ))}
      </div>

      {/* Main Content: Posted Jobs */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-primary flex items-center gap-3">
            <TrendingUp size={24} className="text-secondary" /> Active Listings
          </h2>
          <div className="relative w-full sm:w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
             <input 
               type="text" 
               placeholder="Filter jobs..." 
               className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all"
             />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {jobsToDisplay.map((job, idx) => (
              <motion.div 
                key={job._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-surface-container-lowest border border-outline-variant p-8 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
              >
                <div className="absolute top-8 right-8 flex gap-3 items-center">
                  <span className={`px-3 py-1 rounded-xl text-[10px] font-bold uppercase tracking-widest ${
                    job.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {job.status || 'Active'}
                  </span>
                </div>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="space-y-4 max-w-[65%]">
                    <div className="flex items-center gap-5">
                       <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500 border border-primary/10">
                          <Briefcase size={32} />
                       </div>
                       <div>
                          <h3 className="text-2xl font-bold text-primary group-hover:text-secondary transition-colors">{job.title}</h3>
                          <p className="text-on-surface-variant font-medium">{job.company} • <MapPin size={14} className="inline" /> {job.location}</p>
                       </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-xs font-bold text-on-surface-variant">
                      <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-1.5 rounded-xl border border-outline-variant/50">
                        <Clock size={16} className="text-blue-500" /> {job.workType}
                      </div>
                      <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-1.5 rounded-xl border border-outline-variant/50">
                        <Calendar size={16} className="text-purple-500" /> Posted {new Date(job.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {job.skillsRequired?.map((skill: string) => (
                        <span key={skill} className="bg-secondary/5 text-secondary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-secondary/10">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="text-center px-10 py-5 bg-surface-container border border-outline-variant rounded-[2rem] shadow-inner">
                      <p className="text-4xl font-extrabold text-primary">{job.applicants || 0}</p>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">Applicants</p>
                    </div>
                    <Link 
                      to="/recruiter/applicants" 
                      className="bg-primary text-on-primary p-5 rounded-2xl hover:scale-110 active:scale-95 transition-all shadow-xl shadow-primary/20 group/btn"
                    >
                      <ArrowRight size={24} className="group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* AI Intelligence Footer */}
      <section className="bg-primary text-on-primary p-12 rounded-[3rem] relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 w-96 h-96 bg-secondary opacity-20 blur-[100px] rounded-full -mr-20 -mt-20"></div>
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="max-w-[800px]">
               <h3 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Sparkles size={32} className="text-secondary" /> Smart Sourcing Insight
               </h3>
               <p className="text-on-primary/80 text-lg leading-relaxed">
                  Your most successful hires come from candidates with <strong className="text-white">Next.js</strong> and <strong className="text-secondary">AI Prompt Engineering</strong> experience. Our matching engine has automatically prioritized these skills in your active listings.
               </p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] w-full md:w-[320px] shadow-2xl">
                <p className="text-xs uppercase tracking-widest opacity-60 mb-1">Top Match Accuracy</p>
                <p className="text-4xl font-extrabold">98.4%</p>
                <div className="mt-6 space-y-3">
                   <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-secondary w-[92%]"></div>
                   </div>
                   <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Candidate readiness score</p>
                </div>
            </div>
         </div>
      </section>
    </div>
  );
}
