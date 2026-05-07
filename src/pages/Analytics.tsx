import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Target, 
  ArrowDownRight, 
  Users, 
  Briefcase, 
  Star,
  Activity,
  Calendar,
  Filter,
  Download,
  Sparkles,
  Zap,
  BrainCircuit,
  AlertCircle,
  ArrowUpRight,
  ShieldCheck,
  MessageSquare
} from 'lucide-react';
import { useState, useEffect } from 'react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { askAI } from '../lib/ai';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, Cell
} from 'recharts';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

interface AnalyticsData {
  readinessScore: number;
  marketDemand: string;
  salaryBenchmark: string;
  trendingSkills: string[];
  suggestions: { title: string; text: string }[];
  skillDistribution: { subject: string, A: number, fullMark: number }[];
  marketReach: { name: string, value: number }[];
}

const mockData: AnalyticsData = {
  readinessScore: 82,
  marketDemand: "High",
  salaryBenchmark: "$135k",
  trendingSkills: ["React", "TypeScript", "Node.js", "AI/ML"],
  suggestions: [
    { title: "Career Growth", text: "Target Senior Engineering roles by leading full-stack architectures." },
    { title: "Resume Improvement", text: "Highlight quantifiable business impact in your recent roles." },
    { title: "Market Positioning", text: "You are in the top 10% for frontend ecosystems." },
    { title: "Interview Prep", text: "Focus on system design and scaling large applications." },
    { title: "Skill-Gap Analysis", text: "Add Cloud infrastructure (AWS/GCP) to balance your profile." }
  ],
  skillDistribution: [
    { subject: "Technical", A: 85, fullMark: 100 },
    { subject: "Soft Skills", A: 75, fullMark: 100 },
    { subject: "Strategy", A: 80, fullMark: 100 },
    { subject: "Leadership", A: 65, fullMark: 100 },
    { subject: "Innovation", A: 90, fullMark: 100 }
  ],
  marketReach: [
    { name: "Jan", value: 300 },
    { name: "Feb", value: 450 },
    { name: "Mar", value: 400 },
    { name: "Apr", value: 700 },
    { name: "May", value: 650 },
    { name: "Jun", value: 850 }
  ]
};

export default function Analytics() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [insights, setInsights] = useState<AnalyticsData | null>(null);
  const [aiProfile, setAiProfile] = useState<any>(null);

  const fetchProfile = async () => {
    if (!user?.uid) return;
    try {
      const res = await fetch(`${API_BASE_URL}/ai-profile/${user.uid}`);
      const data = await res.json();
      if (data.success) {
        setAiProfile(data.profile);
      }
    } catch (e) {
      console.error("Profile fetch failed");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user?.uid]);

  const stats = [
    { label: 'Profile Views', value: '1,284', change: '+12.5%', trend: 'up', icon: Users },
    { label: 'Search Appearances', value: '842', change: '+5.2%', trend: 'up', icon: Target },
    { label: 'Recruiter Engagement', value: '156', change: '+18.7%', trend: 'up', icon: MessageSquare },
    { label: 'Skill Match Rate', value: `${insights?.readinessScore || 88}`, change: '+3.4%', trend: 'up', icon: Star },
  ];

  useEffect(() => {
    const fetchAndAnalyze = async () => {
      if (!user?.uid) return;
      
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const userData = userDoc.exists() ? userDoc.data() : null;
        
          if (userData || aiProfile) {
            setGenerating(true);
            const context = aiProfile ? `User Performance Profile: ${JSON.stringify(aiProfile)}` : "";
            const prompt = `
              Generate a comprehensive career analytics report.
              Context: ${context}
              Skills: ${userData?.skills?.join(', ')}
              Headline: ${userData?.headline}
              
              Return ONLY a JSON object:
              {
                "readinessScore": ${aiProfile?.overallReadiness || 85},
                "marketDemand": "High",
                "salaryBenchmark": "$145k",
                "trendingSkills": ["Skill A", "Skill B"],
                "suggestions": [
                  { "title": "Career Growth", "text": "Concise advice..." },
                  { "title": "Resume Improvement", "text": "Concise advice..." },
                  { "title": "Market Positioning", "text": "Concise advice..." },
                  { "title": "Interview Prep", "text": "Concise advice..." },
                  { "title": "Skill-Gap Analysis", "text": "Concise advice..." }
                ],
                "skillDistribution": [
                  {"subject": "Technical", "A": ${aiProfile?.technicalStrength || 90}, "fullMark": 100},
                  {"subject": "Soft Skills", "A": ${aiProfile?.communicationConfidence || 70}, "fullMark": 100},
                  {"subject": "Strategy", "A": ${aiProfile?.problemSolving || 85}, "fullMark": 100},
                  {"subject": "Leadership", "A": 60, "fullMark": 100},
                  {"subject": "Innovation", "A": ${aiProfile?.aiAdaptability || 95}, "fullMark": 100}
                ],
                "marketReach": [
                  {"name": "Jan", "value": 400},
                  {"name": "Feb", "value": 300},
                  {"name": "Mar", "value": 600},
                  {"name": "Apr", "value": 800},
                  {"name": "May", "value": 500},
                  {"name": "Jun", "value": 900}
                ]
              }
            `;
          
          const aiResponse = await askAI(prompt, "Career Data Analyst");
          let parsedData = null;
          try {
            const cleanJson = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
            parsedData = JSON.parse(cleanJson);
          } catch (e) {
            console.error("Failed to parse Analytics JSON:", e, aiResponse);
            parsedData = mockData;
          }
          setInsights(parsedData);
        } else {
          setInsights(mockData);
        }
      } catch (error) {
        console.error("Analytics Error:", error);
        toast.error("Failed to generate AI insights, using cached metrics.");
        setInsights(mockData);
      } finally {
        setLoading(false);
        setGenerating(false);
      }
    };

    fetchAndAnalyze();
  }, [user]);

  const downloadReport = () => {
    if (!insights) return;
    const reportText = `
      CAREEREDGE AI ANALYTICS REPORT
      Generated for: ${user?.email}
      Date: ${new Date().toLocaleDateString()}
      
      OVERALL READINESS: ${insights.readinessScore}
      MARKET DEMAND: ${insights.marketDemand}
      SALARY BENCHMARK: ${insights.salaryBenchmark}
      
      TRENDING SKILLS TO LEARN:
      ${insights.trendingSkills.join('\n- ')}
      
      AI SUGGESTIONS:
      ${insights.suggestions.map(s => `${s.title}: ${s.text}`).join('\n- ')}
    `;
    
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CareerEdge_Report_${user?.uid.slice(0,5)}.txt`;
    a.click();
    toast.success("Report downloaded!");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
             <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
             <BrainCircuit size={64} className="text-primary animate-spin relative z-10" style={{ animationDuration: '3s' }} />
          </div>
          <p className="text-on-surface-variant font-label-md animate-pulse">Synchronizing Neural Data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-[1500px] mx-auto w-full space-y-10">
          


          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant p-6 rounded-[2.5rem] tonal-elevation-1 hover:border-primary/30 transition-all shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-2xl bg-primary/5 text-primary">
                    <stat.icon size={24} />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${stat.trend === 'up' ? 'text-green-500' : 'text-error'}`}>
                    {stat.trend === 'up' ? <TrendingUp size={14} /> : <ArrowDownRight size={14} />}
                    {stat.change}
                  </div>
                </div>
                <p className="text-3xl font-bold text-primary mb-1">{stat.value}</p>
                <p className="text-sm text-on-surface-variant font-label-md">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* Market Visibility Chart */}
            <div className="xl:col-span-8 bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-8 tonal-elevation-1 overflow-hidden min-h-[450px] flex flex-col">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h3 className="text-xl font-bold text-primary">Market Reach Index</h3>
                  <p className="text-on-surface-variant text-sm">Aggregated visibility across hiring networks</p>
                </div>
                <div className="flex items-center gap-4 bg-surface-container-low p-2 rounded-xl">
                   <div className="flex items-center gap-2 px-3">
                     <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
                     <span className="text-[10px] font-bold uppercase">Reach</span>
                   </div>
                </div>
              </div>

              <div className="flex-1 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={insights?.marketReach || []}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Intelligence Panel */}
            <div className="xl:col-span-4 bg-primary text-on-primary rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden flex flex-col">
               <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-secondary/30 blur-[80px] rounded-full pointer-events-none"></div>
               
               <div className="flex items-center gap-4 mb-10 relative z-10">
                  <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                    <Activity size={28} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Neural Insights</h3>
                    <p className="text-white/70 text-xs uppercase tracking-widest font-bold">Version 2.4.1</p>
                  </div>
               </div>

               <div className="space-y-6 flex-1 relative z-10">
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 group hover:bg-white/10 transition-all">
                    <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-3">Market Demand</p>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-bold">{insights?.marketDemand || '...'}</span>
                      <div className="bg-green-500/20 text-green-300 p-2 rounded-xl">
                        <ArrowUpRight size={20} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 group hover:bg-white/10 transition-all">
                    <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-3">Salary Benchmark</p>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-bold">{insights?.salaryBenchmark || '...'}</span>
                      <span className="text-[10px] bg-secondary px-2 py-1 rounded-lg font-bold uppercase">Top 5%</span>
                    </div>
                  </div>

                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6">
                    <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-4">Trending Skills</p>
                    <div className="flex flex-wrap gap-2">
                       {insights?.trendingSkills.map(skill => (
                         <span key={skill} className="bg-white/10 px-3 py-1.5 rounded-xl text-[10px] font-bold border border-white/5">{skill}</span>
                       ))}
                    </div>
                  </div>
               </div>

               <button 
                onClick={downloadReport}
                className="w-full bg-white text-primary py-4.5 rounded-[1.5rem] font-label-lg hover:scale-[1.02] active:scale-95 transition-all mt-10 relative z-10 flex items-center justify-center gap-3 shadow-xl"
               >
                 <Download size={20} /> Download Intelligence
               </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
             {/* Radar Chart for Skill Distribution */}
             <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-10 tonal-elevation-1 min-h-[400px] flex flex-col">
                <h3 className="text-xl font-bold text-primary mb-10">Competency Map</h3>
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={insights?.skillDistribution || []}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} />
                      <PolarRadiusAxis hide />
                      <Radar name="Skills" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
             </div>

             {/* AI Suggestions List */}
             <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-10 tonal-elevation-1">
                <div className="flex items-center gap-3 mb-10">
                   <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shadow-sm border border-secondary/10">
                      <Sparkles size={24} />
                   </div>
                   <h3 className="text-xl font-bold text-primary">Descriptive Insights</h3>
                </div>
                <div className="space-y-4">
                   {insights?.suggestions.map((sug, i) => (
                     <div key={i} className="flex gap-4 p-6 rounded-3xl bg-surface-container-low/50 backdrop-blur-md border border-outline-variant/30 group hover:bg-surface-container-low hover:border-secondary/30 hover:shadow-md transition-all duration-300">
                        <div className="w-12 h-12 rounded-2xl bg-surface-container-highest flex items-center justify-center text-primary shadow-inner shrink-0 group-hover:scale-110 transition-transform">
                           {i === 0 ? <TrendingUp size={20} /> : i === 1 ? <Target size={20} /> : i === 2 ? <Activity size={20} /> : i === 3 ? <MessageSquare size={20} /> : <BrainCircuit size={20} />}
                        </div>
                        <div>
                          <h4 className="font-label-md text-primary mb-1">{sug.title}</h4>
                          <p className="text-on-surface-variant text-sm leading-relaxed">{sug.text}</p>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

    </div>
  );
}
