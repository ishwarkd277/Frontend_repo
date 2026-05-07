import { motion } from 'motion/react';
import { askAI } from "../lib/ai";
import toast from "react-hot-toast";
import {
  Trophy,
  Timer,
  Target,
  BrainCircuit,
  ChevronRight,
  Play,
  Star,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BarChart3,
  Mic,
  Award,
  BookOpen,
  ArrowUpRight,
  RefreshCw
} from 'lucide-react';
import { useState } from 'react';
import ThemeToggle from '../components/ThemeToggle';
import AssessmentModal from '../components/AssessmentModal';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';
import { API_BASE_URL } from '../config';
export default function Assessments() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<{ title: string, type: string }>({ title: '', type: '' });
  const [aiProfile, setAiProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [learningPath, setLearningPath] = useState<any[]>([]);

  const fetchProfile = async () => {
    if (!user?.uid) return;
    try {
      const res = await fetch(`${API_BASE_URL}/ai-profile/${user.uid}`);
      const data = await res.json();
      if (data.success) {
        setAiProfile(data.profile);
      }
    } catch (e) {
      console.error("Failed to fetch AI profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const generatePath = async () => {
      if (!aiProfile || aiProfile.allWeaknesses.length === 0) return;
      try {
        const prompt = `Based on these user weaknesses: ${JSON.stringify(aiProfile.allWeaknesses)}, generate a highly specific 3-week technical learning roadmap.
        If weak in backend, include: Express.js, MongoDB, REST APIs.
        If weak in DSA, include: recursion, sorting, complexity analysis.
        If weak in design, include: WCAG accessibility, spacing, typography.
        Return ONLY JSON array: [{"week": "Week 1", "title": "Topic Name", "desc": "Concrete learning goal"}]`;
        const res = await askAI(prompt, "Career Coach");
        const cleanJson = res.replace(/```json/gi, '').replace(/```/g, '').trim();
        setLearningPath(JSON.parse(cleanJson));
      } catch (e) {
        console.error("Path gen failed");
      }
    };
    if (aiProfile) generatePath();
  }, [aiProfile]);

  useEffect(() => {
    fetchProfile();
  }, [user?.uid]);

  const openAssessment = (title: string, type: string = 'Skill Test') => {
    setSelectedAssessment({ title, type });
    setModalOpen(true);
  };

  const handleComplete = (score: number) => {
    fetchProfile();
  };



  const stats = [
    { label: 'Completed', value: '12', icon: CheckCircle2, color: 'text-green-500' },
    { label: 'Avg. Score', value: '84', icon: Target, color: 'text-secondary' },
    { label: 'Skill Level', value: 'Expert', icon: Award, color: 'text-tertiary' },
    { label: 'AI Readiness', value: '92', icon: BrainCircuit, color: 'text-primary' },
  ];

  const tests = [
    {
      id: 1,
      title: 'Aptitude Test',
      category: 'General',
      duration: '45 mins',
      difficulty: 'Medium',
      attempts: 2,
      progress: 65,
      icon: Target,
      color: 'bg-blue-500/10 text-blue-500'
    },
    {
      id: 2,
      title: 'Coding Assessment',
      category: 'Technical',
      duration: '90 mins',
      difficulty: 'Hard',
      attempts: 1,
      progress: 40,
      icon: RefreshCw,
      color: 'bg-yellow-500/10 text-yellow-500'
    },
    {
      id: 3,
      title: 'UI/UX Design',
      category: 'Design',
      duration: '60 mins',
      difficulty: 'Hard',
      attempts: 0,
      progress: 0,
      icon: Sparkles,
      color: 'bg-purple-500/10 text-purple-500'
    },
    {
      id: 4,
      title: 'AI Fundamentals',
      category: 'AI/ML',
      duration: '30 mins',
      difficulty: 'Easy',
      attempts: 3,
      progress: 100,
      icon: BrainCircuit,
      color: 'bg-green-500/10 text-green-500'
    },
  ];

  const results = [
    { test: 'Frontend Dev', score: 92, percentile: 98, time: '24m', date: '2 days ago' },
    { test: 'System Design', score: 78, percentile: 85, time: '42m', date: '1 week ago' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-8 w-full max-w-[1280px] mx-auto flex-1 space-y-10"
    >



          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {[
              { label: 'Completed', value: aiProfile?.totalAssessments || 0, icon: CheckCircle2, color: 'text-green-500' },
              { label: 'Technical Index', value: `${aiProfile?.technicalStrength || 0}`, icon: Target, color: 'text-secondary' },
              { label: 'Confidence', value: `${aiProfile?.communicationConfidence || 0}`, icon: Award, color: 'text-tertiary' },
              { label: 'AI Readiness', value: `${aiProfile?.overallReadiness || 0}`, icon: BrainCircuit, color: 'text-primary' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant p-6 rounded-[2rem] tonal-elevation-1"
              >
                <div className="flex items-center gap-4 mb-3">
                  <div className={`p-3 rounded-2xl bg-surface-container-high ${stat.color}`}>
                    <stat.icon size={24} />
                  </div>
                  <p className="font-label-sm text-on-surface-variant">{stat.label}</p>
                </div>
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
            {/* Left Column: Skill Tests & Gap Analysis */}
            <div className="xl:col-span-8 space-y-10">

              {/* Tabs & Search */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex bg-surface-container p-1 rounded-xl w-full sm:w-auto">
                  {['all', 'technical', 'design', 'soft skills'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 sm:flex-none px-6 py-2 rounded-lg font-label-sm transition-all capitalize ${activeTab === tab ? 'bg-surface-container-lowest shadow-sm text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Skill Test Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tests.map((test, idx) => (
                  <motion.div
                    key={test.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-8 hover:shadow-2xl hover:border-secondary/30 transition-all duration-500 cursor-pointer relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                      <test.icon size={120} />
                    </div>

                    <div className="flex items-start justify-between mb-8 relative z-10">
                      <div className={`p-4 rounded-[1.5rem] ${test.color} shadow-sm group-hover:scale-110 transition-transform duration-500`}>
                        <test.icon size={28} />
                      </div>
                      <div className="text-right">
                        <span className="bg-surface-container-high text-on-surface-variant px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 inline-block">
                          {test.category}
                        </span>
                        <div className="flex items-center gap-2 text-on-surface-variant text-xs mt-1">
                          <Timer size={14} /> {test.duration}
                        </div>
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">{test.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-on-surface-variant mb-8">
                      <span className="flex items-center gap-1"><Star size={14} className="text-secondary" /> {test.difficulty}</span>
                      <span className="flex items-center gap-1"><RefreshCw size={14} /> {aiProfile?.history?.filter((h: any) => h.category === test.title).length || 0} attempts</span>
                    </div>

                    <div className="space-y-4 relative z-10">
                      <div className="flex justify-between items-center text-sm font-label-md">
                        <p className="text-on-surface-variant">Readiness Score</p>
                        <p className="text-primary">{aiProfile?.history?.find((h: any) => h.category === test.title)?.score || 0}</p>
                      </div>
                      <div className="h-2.5 bg-surface-container rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${aiProfile?.history?.find((h: any) => h.category === test.title)?.score || 0}%` }}
                          transition={{ duration: 1, delay: idx * 0.1 + 0.5 }}
                          className="h-full bg-gradient-to-r from-secondary to-primary"
                        />
                      </div>
                      <button
                        onClick={() => openAssessment(test.title)}
                        className="w-full mt-4 bg-primary text-on-primary py-3.5 rounded-2xl font-label-md flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-primary/20 active:scale-[0.98] transition-all"
                      >
                        {test.progress === 100 ? 'Retake Challenge' : 'Start Assessment'}
                        <Play size={16} className="fill-current" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* AI Skill Gap Analysis */}
              <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-10 tonal-elevation-1">
                <div className="flex items-center gap-4 mb-10">
                  <div className="p-4 rounded-2xl bg-primary/10 text-primary">
                    <BarChart3 size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-primary">AI Skill Gap Analysis</h3>
                    <p className="text-on-surface-variant font-body-sm">Detected strengths and suggested growth areas</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="font-label-md">Technical Index</span>
                        <span className="text-secondary">{aiProfile?.technicalStrength || 0}</span>
                      </div>
                      <div className="h-2 bg-surface-container rounded-full"><div className="h-full bg-secondary rounded-full" style={{ width: `${aiProfile?.technicalStrength || 0}%` }}></div></div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="font-label-md">Problem Solving</span>
                        <span className="text-primary">{aiProfile?.problemSolving || 0}</span>
                      </div>
                      <div className="h-2 bg-surface-container rounded-full"><div className="h-full bg-primary rounded-full" style={{ width: `${aiProfile?.problemSolving || 0}%` }}></div></div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="font-label-md">Design Thinking</span>
                        <span className="text-tertiary">{aiProfile?.designThinking || 0}</span>
                      </div>
                      <div className="h-2 bg-surface-container rounded-full"><div className="h-full bg-tertiary rounded-full" style={{ width: `${aiProfile?.designThinking || 0}%` }}></div></div>
                    </div>
                  </div>

                  <div className="bg-surface-container-low p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-3 text-secondary font-label-md">
                      <Sparkles size={20} /> AI Skill Insight
                    </div>
                    <p className="text-on-surface-variant text-sm leading-relaxed">
                      {aiProfile?.allWeaknesses?.length > 0 
                        ? `Focus on improving your skills in ${aiProfile.allWeaknesses.slice(0, 2).join(' and ')}. Your ${aiProfile.allStrengths[0] || 'general performance'} is already strong.`
                        : "Complete more assessments to get personalized skill insights and career growth recommendations."}
                    </p>
                    <button className="flex items-center gap-2 text-primary font-label-md hover:underline">
                      Explore recommended path <ArrowUpRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Recent Results & Mock Interview */}
            <div className="xl:col-span-4 space-y-10">

              {/* Mock Interview Module */}
              <div className="bg-primary text-on-primary rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-secondary/20 blur-[80px] rounded-full pointer-events-none"></div>

                <div className="flex items-center gap-4 mb-8">
                  <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md">
                    <Mic size={28} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Mock Interview</h3>
                    <p className="text-white/70 text-xs">AI-simulated environments</p>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
                  <p className="text-sm italic opacity-80 mb-4">
                    {aiProfile?.allWeaknesses?.length > 0 
                      ? `"Based on your performance, let's discuss your experience with ${aiProfile.allWeaknesses[0]}..."`
                      : `"Ready to start your adaptive AI interview session?"`}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Confidence Index</span>
                    <span className="text-xs font-bold">{aiProfile?.communicationConfidence || 0}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full mt-2">
                    <div className="h-full bg-white rounded-full" style={{ width: `${aiProfile?.communicationConfidence || 0}%` }}></div>
                  </div>
                </div>

                <button
                  onClick={() => openAssessment('General Management', 'Mock Interview')}
                  className="w-full bg-white text-primary py-4 rounded-2xl font-label-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  Start Session <ChevronRight size={18} />
                </button>
              </div>

              {/* Career Readiness Summary */}
              <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-8 tonal-elevation-1">
                <h3 className="text-xl font-bold text-primary mb-8 flex items-center gap-3">
                  <Sparkles size={20} className="text-secondary" /> Career Readiness
                </h3>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-on-surface">Hiring Probability</p>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">AI Calculation</p>
                    </div>
                    <div className="text-2xl font-bold text-secondary">
                      {aiProfile ? Math.min(99, Math.round(aiProfile.overallReadiness * 1.1)) : 0}
                    </div>
                  </div>
                  
                  <div className="w-full h-3 bg-surface-container rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-secondary to-primary"
                      animate={{ width: `${aiProfile ? Math.min(99, Math.round(aiProfile.overallReadiness * 1.1)) : 0}%` }}
                    />
                  </div>

                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {aiProfile?.overallReadiness > 80 
                        ? "You are in the top 5% of candidates for your target roles. Recruiter engagement is expected to be high."
                        : "Complete more technical assessments to increase your visibility to top-tier recruiters."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Recent Results */}
              <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-8 tonal-elevation-1">
                <h3 className="text-xl font-bold text-primary mb-8 flex items-center gap-3">
                  <Trophy size={20} className="text-secondary" /> Recent Performance
                </h3>

                <div className="space-y-6">
                  {(aiProfile?.history || []).slice(0, 3).map((res: any, i: number) => (
                    <div key={i} className={`flex items-center justify-between gap-4 ${i !== 2 ? 'pb-6 border-b border-outline-variant' : ''}`}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary font-bold text-lg">
                          {res.score}
                        </div>
                        <div>
                          <p className="font-label-md text-on-surface">{res.category}</p>
                          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">{new Date(res.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-label-md text-secondary">Passed</p>
                        <p className="text-[10px] text-on-surface-variant uppercase">Status</p>
                      </div>
                    </div>
                  ))}
                  {(!aiProfile?.history || aiProfile.history.length === 0) && (
                    <p className="text-sm text-on-surface-variant italic text-center py-4">No assessments completed yet.</p>
                  )}
                </div>

                <button className="w-full mt-8 text-on-surface-variant font-label-sm hover:text-primary transition-colors">
                  View all transcripts
                </button>
              </div>

              {/* AI-Generated Learning Path */}
              <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-8 tonal-elevation-1">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-primary flex items-center gap-3">
                    <BookOpen size={20} className="text-secondary" /> AI Learning Path
                  </h3>
                  <span className="bg-secondary/10 text-secondary text-[10px] font-bold uppercase px-3 py-1 rounded-full">Auto-Generated</span>
                </div>
                
                <div className="mb-6 bg-surface-container p-4 rounded-2xl border border-outline-variant/50">
                  <p className="text-xs text-on-surface-variant mb-2 uppercase tracking-wider font-bold">Targeted Weaknesses</p>
                  <div className="flex flex-wrap gap-2">
                    {aiProfile?.allWeaknesses?.length > 0 ? (
                      aiProfile.allWeaknesses.slice(0, 3).map((w: string) => (
                        <span key={w} className="bg-error/10 text-error px-2 py-1 rounded-lg text-xs font-bold">{w}</span>
                      ))
                    ) : (
                      <span className="text-xs text-on-surface-variant italic">Complete tests to identify gaps</span>
                    )}
                  </div>
                </div>

                <div className="space-y-0 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-outline-variant before:to-transparent">
                  {(learningPath.length > 0 ? learningPath : [
                    { week: 'Week 1', title: 'Neural Foundation', desc: 'Complete your first assessment to unlock personalized steps.', active: true },
                    { week: 'Week 2', title: 'Skill Calibration', desc: 'Identify core technical gaps through mock interviews.', active: false },
                    { week: 'Week 3', title: 'Industry Readiness', desc: 'Final review of AI ethics and advanced patterns.', active: false }
                  ]).map((step, i) => (
                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full border-4 border-surface ${i === 0 ? 'bg-secondary text-white shadow-lg shadow-secondary/20 scale-110' : 'bg-surface-container-high text-on-surface-variant'} shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10 transition-transform`}>
                        {i === 0 && <CheckCircle2 size={14} />}
                        <span className={i === 0 ? 'hidden' : 'block text-[10px] font-bold'}>{i + 1}</span>
                      </div>
                      <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl bg-surface border border-outline-variant shadow-sm hover:border-secondary/30 transition-all ml-4 md:ml-0 my-3">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${i === 0 ? 'text-secondary' : 'text-on-surface-variant'}`}>{step.week}</span>
                        <h4 className="font-label-md text-primary mt-1 mb-1">{step.title}</h4>
                        <p className="text-xs text-on-surface-variant leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <button className="w-full mt-6 bg-surface-container text-on-surface py-3 rounded-xl font-label-md hover:bg-surface-container-high transition-colors text-sm flex items-center justify-center gap-2">
                  View Full Roadmap <ArrowUpRight size={16} />
                </button>
              </div>
            </div>
          </div>
          <AssessmentModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            title={selectedAssessment.title}
            type={selectedAssessment.type}
            onComplete={handleComplete}
          />
    </motion.div>
  );
}

function TrendingUpIcon({ size, className }: { size: number, className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
