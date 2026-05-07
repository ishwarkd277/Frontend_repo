import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Grid, 
  List, 
  Zap, 
  ChevronDown, 
  Filter, 
  Sparkles, 
  Briefcase, 
  MapPinned,
  TrendingUp,
  DollarSign,
  Clock,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

export default function JobMatches() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, [user?.uid]);

  const fetchData = async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      // 1. Fetch Career Analytics (for matching context)
      const analyticsRes = await fetch(`${API_BASE_URL}/career-analytics/${user.uid}`);
      const analyticsData = await analyticsRes.json();
      
      // 2. Fetch All Jobs from MongoDB
      const jobsRes = await fetch(`${API_BASE_URL}/jobs`);
      const jobsData = await jobsRes.json();

      if (jobsData.success) {
        const allJobs = jobsData.jobs;
        const candidateProfile = analyticsData.analytics || {};
        setAnalytics(candidateProfile);

        // 3. AI Matching Logic
        const matchedJobs = allJobs.map((job: any) => {
          let score = 50; // Base score
          
          // Match by skills
          const jobSkills = job.skillsRequired?.map((s: string) => s.toLowerCase()) || [];
          const candidateSkills = [
            ...(candidateProfile.technicalSkills || []),
            ...(candidateProfile.softSkills || [])
          ].map(s => s.toLowerCase());

          const matchingSkills = jobSkills.filter((s: string) => candidateSkills.includes(s));
          const skillMatchPercent = jobSkills.length > 0 ? (matchingSkills.length / jobSkills.length) * 40 : 20;
          score += skillMatchPercent;

          // Match by title/role
          const title = job.title.toLowerCase();
          if (candidateProfile.strongestSkills?.some((s: string) => title.includes(s.toLowerCase()))) {
            score += 10;
          }

          // Caps score at 98 for realism
          score = Math.min(Math.round(score), 98);

          return {
            ...job,
            matchScore: score,
            matchingSkills
          };
        }).sort((a: any, b: any) => b.matchScore - a.matchScore);

        setMatches(matchedJobs);
      } else {
        // Fallback to demo jobs if API fails
        setMatches(demoMatches);
      }
    } catch (e) {
      console.error("Failed to fetch data", e);
      setMatches(demoMatches);
      toast.error("Using demo data: Backend connection issues");
    } finally {
      setLoading(false);
    }
  };



  const demoMatches = [
    {
      _id: 'demo-1',
      title: 'Senior Frontend Engineer',
      company: 'InnovateAI',
      location: 'San Francisco, CA (Remote)',
      salary: '$140k - $180k',
      workType: 'Remote',
      createdAt: new Date().toISOString(),
      skillsRequired: ['React', 'TypeScript', 'Node.js', 'GraphQL'],
      matchScore: 96,
      matchingSkills: ['react', 'typescript', 'node.js'],
      recruiterId: 'recruiter-1'
    },
    {
      _id: 'demo-2',
      title: 'AI Product Designer',
      company: 'FutureScale',
      location: 'Austin, TX',
      salary: '$110k - $150k',
      workType: 'Hybrid',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      skillsRequired: ['Figma', 'UI/UX', 'AI Prompting', 'React'],
      matchScore: 88,
      matchingSkills: ['figma', 'ui/ux'],
      recruiterId: 'recruiter-2'
    },
    {
      _id: 'demo-3',
      title: 'Full Stack Developer',
      company: 'Stellar Systems',
      location: 'New York, NY',
      salary: '$130k - $160k',
      workType: 'On-site',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      skillsRequired: ['Next.js', 'Tailwind', 'PostgreSQL', 'Prisma'],
      matchScore: 82,
      matchingSkills: ['next.js', 'tailwind'],
      recruiterId: 'recruiter-3'
    },
    {
      _id: 'demo-4',
      title: 'Cloud Architect',
      company: 'Nebula Cloud',
      location: 'Seattle, WA',
      salary: '$160k - $210k',
      workType: 'Remote',
      createdAt: new Date(Date.now() - 259200000).toISOString(),
      skillsRequired: ['AWS', 'Kubernetes', 'Terraform', 'Go'],
      matchScore: 78,
      matchingSkills: ['aws', 'kubernetes'],
      recruiterId: 'recruiter-4'
    },
    {
      _id: 'demo-5',
      title: 'Mobile App Developer',
      company: 'AppVantage',
      location: 'London, UK',
      salary: '£80k - £110k',
      workType: 'Hybrid',
      createdAt: new Date(Date.now() - 432000000).toISOString(),
      skillsRequired: ['React Native', 'Swift', 'Kotlin', 'Firebase'],
      matchScore: 74,
      matchingSkills: ['react native', 'firebase'],
      recruiterId: 'recruiter-5'
    }
  ];

  const handleApply = async (job: any) => {
    if (!user?.uid) return;
    setApplying(job._id);

    try {
      const applicationData = {
        jobId: job._id,
        candidateId: user.uid,
        recruiterId: job.recruiterId,
        candidateName: user.name || "Candidate",
        candidateEmail: user.email,
        atsScore: analytics?.overallScore || 75,
        readinessScore: analytics?.careerReadiness || 80,
        resumeSummary: analytics?.learningPath?.[0] || "No summary available",
        status: "Applied"
      };

      const res = await fetch(`${API_BASE_URL}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicationData)
      });

      const data = await res.json();
      if (data.success) {
        toast.success(`Applied to ${job.title} successfully!`);
        
        // Create notification for candidate
        await fetch(`${API_BASE_URL}/notifications`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.uid,
            title: "Application Sent",
            message: `Your application for ${job.title} at ${job.company} has been received.`,
            type: "Application Status"
          })
        });

        // Create notification for recruiter
        await fetch(`${API_BASE_URL}/notifications`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: job.recruiterId,
            title: "New Applicant",
            message: `${user.name} applied for your ${job.title} position.`,
            type: "General"
          })
        });

      } else {
        toast.error("Application failed");
      }
    } catch (e) {
      toast.error("Network error during application");
    } finally {
      setApplying(null);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 w-full font-body-md antialiased"
    >
      {/* Smart AI Notification Alert */}
      <AnimatePresence>
        {!analytics?.overallScore && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 bg-secondary/10 border border-secondary/20 p-6 rounded-[2rem] flex items-center justify-between gap-6 overflow-hidden"
          >
             <div className="flex items-center gap-4">
                <div className="p-3 bg-secondary text-white rounded-2xl shadow-lg">
                   <Zap size={24} />
                </div>
                <div>
                   <h4 className="font-bold text-primary">Optimize Your Matches</h4>
                   <p className="text-sm text-on-surface-variant">Our AI needs more data to provide 99% accurate matches. Upload your resume to unlock premium matching.</p>
                </div>
             </div>
             <Link to="/resume" className="px-6 py-2.5 bg-primary text-on-primary rounded-xl font-bold text-sm whitespace-nowrap hover:scale-105 transition-all">
                Update Resume
             </Link>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Header */}


      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Search & Filter */}
        <aside className="lg:col-span-3 space-y-8">
           <div className="bg-surface-container-lowest border border-outline-variant rounded-[2.5rem] p-8 shadow-sm">
              <h3 className="font-bold text-primary mb-6 uppercase tracking-widest text-xs">Search & Filter</h3>
              <div className="space-y-6">
                <div>
                   <label className="text-xs font-bold text-on-surface-variant block mb-2 uppercase">Job Title</label>
                   <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" size={18} />
                      <input className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all text-sm" placeholder="e.g. React Developer" />
                   </div>
                </div>
                <div>
                   <label className="text-xs font-bold text-on-surface-variant block mb-2 uppercase">Location</label>
                   <div className="relative">
                      <MapPinned className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" size={18} />
                      <input className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl outline-none focus:ring-2 focus:ring-primary/10 transition-all text-sm" placeholder="Remote or City" />
                   </div>
                </div>
                <div className="pt-4 border-t border-outline-variant">
                   <p className="text-xs font-bold text-primary mb-4 flex items-center gap-2">
                     <TrendingUp size={14} /> AI Recommendation Level
                   </p>
                   <div className="space-y-3">
                      {['90%+ Match', '80%+ Match', '70%+ Match'].map((lvl, i) => (
                        <label key={lvl} className="flex items-center gap-3 cursor-pointer group">
                           <input type="checkbox" defaultChecked={i === 0} className="w-5 h-5 rounded border-outline text-primary focus:ring-primary/20" />
                           <span className="text-sm text-on-surface-variant group-hover:text-primary transition-colors">{lvl}</span>
                        </label>
                      ))}
                   </div>
                </div>
              </div>
           </div>

           <div className="bg-primary text-on-primary p-8 rounded-[2.5rem] relative overflow-hidden shadow-2xl group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-secondary opacity-20 blur-3xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700"></div>
              <h4 className="text-xl font-bold mb-3 flex items-center gap-2 z-10 relative">
                <Sparkles size={20} className="text-secondary" /> Resume Insight
              </h4>
              <p className="text-sm text-on-primary/80 mb-6 z-10 relative">Update your resume to let our AI find even more accurate matches for your profile.</p>
              <Link to="/resume" className="w-full py-3 bg-white text-primary rounded-2xl font-bold text-sm block text-center shadow-lg hover:scale-[1.02] active:scale-95 transition-all z-10 relative">Update Now</Link>
           </div>
        </aside>

        {/* Right: Job List */}
        <main className="lg:col-span-9 space-y-8">
           <div className="flex items-center justify-between mb-4">
              <p className="text-on-surface-variant">Showing <span className="text-primary font-bold">{matches.length}</span> optimized opportunities</p>
              <div className="flex items-center gap-2 text-sm">
                 <span className="font-bold text-on-surface-variant">Sort:</span>
                 <select className="bg-transparent border-none font-bold text-primary outline-none cursor-pointer">
                    <option>Highest Match</option>
                    <option>Newest</option>
                    <option>Salary</option>
                 </select>
              </div>
           </div>

           {loading ? (
             <div className="space-y-6">
                {[1,2,3].map(i => (
                  <div key={i} className="h-48 w-full bg-surface-container-low rounded-[2.5rem] animate-pulse border border-outline-variant"></div>
                ))}
             </div>
           ) : matches.length > 0 ? (
             <div className="space-y-6">
                {matches.map((job, idx) => (
                  <motion.div 
                    key={job._id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-surface-container-lowest border border-outline-variant p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:border-primary/20 transition-all group relative overflow-hidden"
                  >
                    {/* Match Score Badge */}
                    <div className="absolute top-8 right-8 text-right">
                       <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">AI Match Score</p>
                       <div className="text-3xl font-extrabold text-primary bg-primary/5 px-4 py-2 rounded-2xl shadow-inner inline-block">
                          {job.matchScore}%
                       </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 items-start">
                       <div className="w-20 h-20 bg-surface-container-high rounded-3xl flex items-center justify-center text-3xl font-bold text-primary shadow-sm shrink-0">
                          {job.company.charAt(0)}
                       </div>
                       <div className="space-y-4 max-w-[65%]">
                          <div>
                             <h3 className="text-2xl font-bold text-primary group-hover:text-secondary transition-colors">{job.title}</h3>
                             <p className="text-on-surface-variant font-label-md flex items-center gap-2 mt-1">
                                {job.company} • <MapPin size={14} /> {job.location}
                             </p>
                          </div>

                          <div className="flex flex-wrap gap-4 text-xs font-bold text-on-surface-variant">
                             <span className="flex items-center gap-1.5"><DollarSign size={14} className="text-green-500" /> {job.salary || "$100k - $140k"}</span>
                             <span className="flex items-center gap-1.5"><Clock size={14} className="text-blue-500" /> {job.workType}</span>
                             <span className="flex items-center gap-1.5"><CalendarIcon size={14} className="text-purple-500" /> Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                          </div>

                          <div className="flex flex-wrap gap-2 pt-2">
                             {job.skillsRequired?.map((skill: string) => (
                               <span key={skill} className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                 job.matchingSkills?.includes(skill.toLowerCase()) 
                                 ? 'bg-green-500/10 text-green-600 border-green-500/20' 
                                 : 'bg-surface-container-high text-on-surface-variant border-outline-variant'
                               }`}>
                                  {skill}
                               </span>
                             ))}
                          </div>
                       </div>
                    </div>

                    <div className="mt-8 pt-8 border-t border-outline-variant flex flex-col sm:flex-row justify-between items-center gap-6">
                       <p className="text-sm text-on-surface-variant italic">
                          <Sparkles size={14} className="inline mr-2 text-secondary" />
                          Our AI matched this role based on your <strong className="text-primary">{(analytics?.strongestSkills?.[0] || "skills")}</strong> expertise and high assessment performance.
                       </p>
                       <div className="flex items-center gap-4 w-full sm:w-auto">
                          <button className="flex-1 sm:flex-none px-8 py-3 border border-outline-variant rounded-2xl font-bold text-sm hover:bg-surface-container transition-all">Details</button>
                          <button 
                            onClick={() => handleApply(job)}
                            disabled={applying === job._id}
                            className={`flex-1 sm:flex-none px-10 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 ${
                              applying === job._id ? 'bg-outline-variant text-on-surface-variant cursor-not-allowed' : 'bg-primary text-on-primary hover:scale-105 active:scale-95'
                            }`}
                          >
                            {applying === job._id ? "Applying..." : "Apply Now"} <ArrowRight size={18} />
                          </button>
                       </div>
                    </div>
                  </motion.div>
                ))}
             </div>
           ) : (
             <div className="py-20 text-center bg-surface-container-lowest border border-dashed border-outline-variant rounded-[3rem]">
                <Briefcase size={64} className="mx-auto text-outline-variant mb-6" />
                <h3 className="text-2xl font-bold text-primary mb-2">No Matching Roles Found</h3>
                <p className="text-on-surface-variant max-w-md mx-auto mb-8">We couldn't find any roles that match your current profile. Try updating your resume or completing more assessments.</p>
                <Link to="/assessments" className="bg-primary text-on-primary px-8 py-4 rounded-2xl font-bold hover:scale-105 transition-all inline-block shadow-xl shadow-primary/20">Go to Assessments</Link>
             </div>
           )}
        </main>
      </div>
    </motion.div>
  );
}

function CalendarIcon({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      className={className}
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
