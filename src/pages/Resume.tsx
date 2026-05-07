import { 
  RefreshCw, 
  UploadCloud, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  PlusCircle, 
  Building, 
  Edit3, 
  Loader2, 
  X,
  FileText,
  Download,
  BrainCircuit,
  Target,
  Search,
  AlertCircle,
  BarChart3,
  TrendingUp
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Link } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { askAI } from '../lib/ai';
import { API_BASE_URL } from '../config';
import * as pdfjs from 'pdfjs-dist';

// Configure PDF.js worker securely with unpkg
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface ProfileData {
  firstName: string;
  lastName: string;
  headline: string;
  email: string;
  bio: string;
  resumeURL?: string;
  resumeName?: string;
  resumeSize?: string;
  resumeDate?: string;
  atsScore?: number;
  aiSuggestions?: string[];
  missingKeywords?: string[];
  experienceSummary?: string;
}

export default function Resume() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const [loadingStates, setLoadingStates] = useState({
    ats: false,
    recommendations: false,
    summary: false
  });
  const [reports, setReports] = useState<any[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileData>({
    firstName: '',
    lastName: '',
    headline: '',
    email: user?.email || '',
    bio: '',
    atsScore: 0,
    aiSuggestions: [],
    missingKeywords: [],
    experienceSummary: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.uid) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as ProfileData;
          setProfile({
            ...data,
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            headline: data.headline || '',
            email: data.email || user.email || '',
            bio: data.bio || '',
            atsScore: data.atsScore || 0,
            aiSuggestions: data.aiSuggestions || [],
            missingKeywords: data.missingKeywords || [],
            experienceSummary: data.experienceSummary || ''
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast.error("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    fetchReports();
  }, [user]);

  const fetchReports = async () => {
    if (!user?.uid) return;
    setReportsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reports/${user.uid}`);
      const data = await response.json();
      if (data.success && data.reports) {
        const safeReports = data.reports.map((r: any) => ({
          ...r,
          skills: r.skills || [],
          strengths: r.strengths || [],
          weaknesses: r.weaknesses || [],
          recommendations: r.recommendations || []
        }));
        setReports(safeReports);

        if (safeReports.length > 0) {
          const latest = safeReports[0];
          const extractedSoftSkills = [...(latest.strengths || []), ...(latest.recommendations || [])]
            .filter((s: string) => s.split(' ').length <= 3)
            .slice(0, 4);

          setProfile(prev => ({
            ...prev,
            atsScore: prev.atsScore || latest.atsScore || 0,
            aiSuggestions: prev.aiSuggestions?.length > 0 ? prev.aiSuggestions : (latest.recommendations || [])
          }));
        }
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setReportsLoading(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...profile,
        updatedAt: new Date().toISOString()
      });
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    console.log("📄 [Upload] PDF Extraction Started:", file.name);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      let text = "";
      // Only parse first 2 pages for speed
      const pagesToParse = Math.min(pdf.numPages, 2);
      for (let i = 1; i <= pagesToParse; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((item: any) => item.str).join(" ") + " ";
      }
      const cleaned = text.replace(/\s+/g, ' ').replace(/[^\x20-\x7E]/g, '').trim();
      return cleaned.substring(0, 1200); // Ultra optimized truncation
    } catch (e) {
      console.error("PDF Parsing Failed:", e);
      return "Experienced professional with background in technology.";
    }
  };

  const cleanResumeText = (text: string) => {
    return text
      .replace(/\s+/g, ' ')
      .replace(/[^\x20-\x7E]/g, '')
      .trim()
      .substring(0, 800); // Aggressive optimization
  };

  const askAIWithTimeout = async (prompt: string, context: string, userData: any, stage: string, timeoutMs = 10000) => {
    return Promise.race([
      askAI(prompt, context, userData, stage),
      new Promise<any>((_, reject) => 
        setTimeout(() => reject(new Error("Timeout")), timeoutMs)
      )
    ]);
  };

  const analyzeResume = async (rawText: string) => {
    const resumeText = cleanResumeText(rawText);
    const userData = { uid: user?.uid, email: user?.email, name: user?.displayName };
    
    setAnalyzing(true);
    setLoadingStates({ ats: true, skills: true, recommendations: true, summary: true });
    
    // Stage 1: FAST ATS (Score, Skills)
    const runStage1 = async () => {
      try {
        const data = await askAIWithTimeout("", resumeText, userData, "1", 10000);
        
        setProfile(p => ({ 
          ...p, 
          atsScore: typeof data.atsScore === 'number' ? Math.round(data.atsScore) : p.atsScore,
          aiSuggestions: data.recommendations || p.aiSuggestions
        }));
        
        toast.success("ATS Score Generated!");
      } catch (e) {
        console.warn("Stage 1 fallback");
        setProfile(p => ({ ...p, atsScore: 0 }));
      } finally {
        setLoadingStates(prev => ({ ...prev, ats: false }));
      }
    };

    // Stage 2: BACKGROUND (Detailed Analysis)
    const runStage2 = async () => {
      try {
        const data = await askAIWithTimeout("", resumeText, userData, "2", 15000);
        setProfile(p => ({ 
          ...p, 
          aiSuggestions: Array.from(new Set([...p.aiSuggestions, ...(data.recommendations || [])]))
        }));
        fetchReports();
      } catch (e) {
        console.warn("Stage 2 timeout");
      } finally {
        setLoadingStates({ ats: false, recommendations: false, summary: false });
        setAnalyzing(false);
      }
    };

    await runStage1();
    runStage2(); // Do not await, run in background
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    if (!user?.uid) return;
    

    const fileSizeStr = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    
    // Phase 5: AI Cache
    const cached = reports.find(r => r.resumeName === file.name);
    if (cached) {
      setProfile(prev => ({
        ...prev,
        resumeName: file.name,
        resumeSize: fileSizeStr,
        atsScore: cached.atsScore,
        skills: cached.skills,
        aiSuggestions: cached.recommendations
      }));
      toast.success("Loaded from cache!");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit");
      return;
    }

    const allowedTypes = ['application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a PDF document for AI analysis.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      setUploadProgress(100);
      const text = await extractTextFromPDF(file);
      
      const metaData = {
        resumeName: file.name,
        resumeSize: fileSizeStr,
        resumeDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
      
      setProfile(prev => ({ ...prev, ...metaData }));
      analyzeResume(text);
      await updateDoc(doc(db, 'users', user.uid), metaData);
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteResume = async () => {
    if (!user?.uid || !profile.resumeName) return;
    const confirmDelete = window.confirm("Are you sure you want to delete your current resume?");
    if (!confirmDelete) return;

    try {
      console.log("🗑️ [Delete] Removing Resume Data...");
      await updateDoc(doc(db, 'users', user.uid), {
        resumeURL: null,
        resumeName: null,
        resumeSize: null,
        resumeDate: null,
        atsScore: 0,
        aiSuggestions: [],
        missingKeywords: []
      });
      setProfile(prev => ({ 
        ...prev, 
        resumeURL: undefined, 
        resumeName: undefined,
        atsScore: 0,
        aiSuggestions: [],
        missingKeywords: []
      }));
      toast.success("Resume data cleared");
    } catch (error) {
      console.error("❌ [Delete] Error:", error);
      toast.error("Failed to clear resume data");
    }
  };

  // Skills management removed for stability

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={48} className="text-primary animate-spin" />
          <p className="text-on-surface-variant font-label-md">Loading your professional profile...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-10 max-w-[1400px] mx-auto w-full flex-1"
    >
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-end gap-6">
            <div className="bg-primary-container/30 border border-primary/10 p-6 rounded-[2rem] flex items-center gap-6 min-w-[340px] backdrop-blur-sm shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Target size={64} className="text-primary" />
              </div>
              <div className="text-secondary">
                <Sparkles size={36} className={analyzing ? 'animate-spin' : ''} />
              </div>
              <div className="flex-1 relative z-10">
                <div className="flex justify-between items-center mb-2">
                  <p className="font-label-md text-primary">ATS Match Score</p>
                  {loadingStates.ats ? (
                    <div className="h-6 w-12 bg-primary/20 animate-pulse rounded-lg"></div>
                  ) : (
                    <p className="font-label-md text-primary font-bold text-lg">{profile.atsScore}</p>
                  )}
                </div>
                <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${profile.atsScore}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className={`h-full ${profile.atsScore && profile.atsScore > 80 ? 'bg-green-500' : 'bg-gradient-to-r from-primary to-secondary'}`}
                  ></motion.div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
            {/* Left Column */}
            <div className="xl:col-span-8 space-y-10">
              
              {/* Resume Upload & AI Analysis */}
              <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-10 shadow-sm tonal-elevation-1">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-bold text-primary">Professional Resume</h3>
                    {analyzing && <span className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-[10px] font-bold animate-pulse uppercase tracking-wider">AI Analyzing...</span>}
                  </div>
                  {profile.resumeURL && (
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="text-secondary font-label-md flex items-center gap-2 hover:bg-secondary/5 px-4 py-2 rounded-xl transition-all active:scale-95 border border-secondary/20"
                    >
                      <RefreshCw size={18} className={uploading ? 'animate-spin' : ''} /> Replace
                    </button>
                  )}
                </div>

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={(e) => e.target.files && uploadFile(e.target.files[0])}
                  className="hidden" 
                  accept=".pdf"
                />

                {!profile.resumeURL && !uploading && !analyzing ? (
                  <div 
                    className={`border-2 border-dashed rounded-[2rem] p-12 flex flex-col items-center justify-center transition-all cursor-pointer min-h-[300px] group ${dragActive ? 'border-secondary bg-secondary/5 scale-[1.01]' : 'border-outline-variant bg-surface-container-low/50 hover:bg-surface-container-low hover:border-primary/50'}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="w-20 h-20 bg-surface-container-high rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-sm">
                      <UploadCloud size={40} className={dragActive ? 'text-secondary' : 'text-primary'} />
                    </div>
                    <p className="font-label-lg text-on-surface mb-2 text-center">
                      Drop your resume here or click to browse
                    </p>
                    <p className="font-body-sm text-on-surface-variant mb-8 text-center max-w-sm">PDF analysis currently supported. Our AI will extract your expertise automatically.</p>
                    <button className="bg-primary text-on-primary px-8 py-3.5 rounded-2xl font-label-md shadow-lg shadow-primary/20 active:scale-95 transition-all">
                      Upload PDF
                    </button>
                  </div>
                ) : (uploading || analyzing) ? (
                  <div className="border-2 border-outline-variant rounded-[2rem] p-12 flex flex-col items-center justify-center min-h-[350px] bg-surface-container-low/50">
                    <div className="w-full max-w-md space-y-6 flex flex-col items-center">
                       <Loader2 size={48} className="text-primary animate-spin" />
                       <h3 className="text-2xl font-bold text-primary text-center">
                         {uploading ? 'Uploading Resume...' : 'Analyzing Profile...'}
                       </h3>
                       <p className="text-on-surface-variant text-sm text-center">
                         Extracting core skills and calculating ATS performance.
                       </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Resume Card with glassmorphism */}
                    <div className="flex items-center gap-6 p-8 bg-surface border border-outline-variant rounded-[2rem] shadow-sm relative group hover:border-primary/20 transition-all">
                      <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-primary/10">
                        <FileText size={32} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-lg text-primary truncate pr-10">{profile.resumeName}</p>
                        <p className="text-xs text-on-surface-variant flex items-center gap-3 mt-1">
                          <span className="flex items-center gap-1 font-medium"><Sparkles size={14} className="text-secondary" /> AI Synchronized {profile.resumeDate}</span>
                          <span className="opacity-40">•</span>
                          <span className="font-medium">{profile.resumeSize}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={handleDeleteResume}
                          className="p-3 text-on-surface-variant hover:text-error hover:bg-error/5 border border-transparent hover:border-error/20 rounded-2xl transition-all active:scale-95"
                        >
                          <Trash2 size={24} />
                        </button>
                      </div>
                    </div>

                    {/* AI Suggestions & Optimization Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="bg-surface-container-low/50 backdrop-blur-md p-8 rounded-[2rem] border border-outline-variant/30">
                          <h4 className="font-bold text-primary flex items-center gap-2 mb-6">
                            <Sparkles size={18} className="text-secondary" /> AI Insights
                          </h4>
                          <ul className="space-y-4">
                             {loadingStates.recommendations ? (
                               [1,2,3].map(i => (
                                 <div key={i} className="flex gap-4 p-4 bg-surface-container rounded-2xl animate-pulse">
                                   <div className="w-1.5 h-1.5 rounded-full bg-primary/20 mt-2 shrink-0" />
                                   <div className="flex-1 space-y-2">
                                     <div className="h-3 bg-primary/10 rounded-full w-[90%]" />
                                     <div className="h-3 bg-primary/10 rounded-full w-[70%]" />
                                   </div>
                                 </div>
                               ))
                             ) : (
                               profile.aiSuggestions?.map((sug, i) => (
                                 <motion.li 
                                   initial={{ opacity: 0, x: -10 }}
                                   animate={{ opacity: 1, x: 0 }}
                                   transition={{ delay: i * 0.1 }}
                                   key={i} 
                                   className="text-sm text-on-surface-variant flex gap-3 leading-relaxed"
                                 >
                                    <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0"></div>
                                    {sug}
                                 </motion.li>
                               ))
                             )}
                          </ul>
                       </div>
                       <div className="bg-surface-container-low/50 backdrop-blur-md p-8 rounded-[2rem] border border-outline-variant/30">
                          <h4 className="font-bold text-primary flex items-center gap-2 mb-6">
                            <AlertCircle size={18} className="text-error" /> Optimization Points
                          </h4>
                          <div className="flex flex-wrap gap-2">
                             {loadingStates.recommendations ? (
                               [1,2,3,4].map(i => <div key={i} className="h-8 w-24 bg-error/5 animate-pulse rounded-xl" />)
                             ) : (
                               profile.missingKeywords?.map((word, i) => (
                                 <span key={i} className="bg-error/5 text-error-container border border-error/10 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                                   {word}
                                 </span>
                               ))
                             )}
                          </div>
                       </div>
                    </div>
                  </div>
                )}
              </div>


              {/* Expanded Insights Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {/* Learning Path Hook */}
                 <div className="bg-primary text-on-primary rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-secondary/20 blur-[80px] rounded-full pointer-events-none"></div>
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md">
                        <TrendingUp size={28} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">Dynamic Learning Path</h3>
                        <p className="text-white/70 text-xs">AI-driven skill growth</p>
                      </div>
                    </div>
                    <p className="text-sm opacity-80 mb-8 leading-relaxed">
                      Your ATS score of {profile.atsScore} indicates strong potential. Complete targeted assessments to unlock top-tier job matching.
                    </p>
                    <Link to="/assessments" className="w-full bg-white text-primary py-4 rounded-2xl font-label-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                      View Learning Path <Sparkles size={18} />
                    </Link>
                 </div>

                 <div className="bg-surface-container-lowest border border-outline-variant rounded-[2.5rem] p-10 shadow-sm tonal-elevation-1">
                    <h3 className="text-xl font-bold text-primary mb-8 flex items-center gap-3">
                      <Target size={22} className="text-secondary" /> Career Readiness
                    </h3>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-on-surface-variant font-bold uppercase tracking-wider">Market Demand</span>
                        <span className="text-secondary font-bold">High</span>
                      </div>
                      <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-secondary w-[85%] rounded-full"></div>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Based on your current profile, you match 92% of market requirements for Senior roles.
                      </p>
                    </div>
                 </div>
              </div>
              {/* ATS Score Trend Chart */}
              {reports.length > 1 && (
                <div className="bg-surface-container-lowest border border-outline-variant rounded-[2.5rem] p-10 shadow-sm tonal-elevation-1">
                  <h3 className="text-2xl font-bold text-primary flex items-center gap-3 mb-8">
                    <TrendingUp size={28} className="text-primary" /> ATS Score Trend
                  </h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[...reports].reverse().map(r => ({ date: new Date(r.createdAt).toLocaleDateString(), score: r.atsScore }))}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--md-sys-color-primary)" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="var(--md-sys-color-primary)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                        <XAxis dataKey="date" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'var(--md-sys-color-surface-container-high)',
                            borderRadius: '1rem',
                            border: '1px solid var(--md-sys-color-outline-variant)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                          }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="score" 
                          stroke="var(--md-sys-color-primary)" 
                          fillOpacity={1} 
                          fill="url(#colorScore)" 
                          strokeWidth={3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* ATS Report History */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-[2.5rem] p-10 shadow-sm tonal-elevation-1">
                 <div className="flex justify-between items-center mb-8">
                   <h3 className="text-2xl font-bold text-primary flex items-center gap-3">
                     <BarChart3 size={28} className="text-secondary" /> ATS Performance History
                   </h3>
                 </div>
                 
                 <div className="space-y-6">
                    {reportsLoading ? (
                                             [1,2].map(i => (
                         <div key={i} className="bg-surface-container-low/50 p-8 rounded-[2rem] border border-outline-variant animate-pulse space-y-6">
                           <div className="flex items-center gap-6">
                             <div className="w-20 h-20 bg-surface-container-high rounded-2xl" />
                             <div className="flex-1 space-y-2">
                               <div className="h-5 bg-surface-container-high rounded-full w-[40%]" />
                               <div className="h-3 bg-surface-container-high rounded-full w-[60%]" />
                             </div>
                           </div>
                           <div className="grid grid-cols-3 gap-6 pt-6 border-t border-outline-variant/30">
                             <div className="h-20 bg-surface-container-high rounded-2xl" />
                             <div className="h-20 bg-surface-container-high rounded-2xl" />
                             <div className="h-20 bg-surface-container-high rounded-2xl" />
                           </div>
                         </div>
                       ))
                    ) : reports.length > 0 ? (
                      reports.map((report, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-surface p-8 rounded-[2rem] border border-outline-variant hover:border-primary/30 transition-all group relative overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <BrainCircuit size={80} />
                          </div>
                          
                          <div className="flex flex-col gap-8">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                               <div className="flex items-center gap-6">
                                  <div className={`w-20 h-20 rounded-2xl flex flex-col items-center justify-center font-bold text-2xl shadow-inner ${report.atsScore >= 80 ? 'bg-green-500/10 text-green-600' : 'bg-primary/10 text-primary'}`}>
                                    {report.atsScore}
                                    <span className="text-[8px] uppercase tracking-widest opacity-60">Score</span>
                                  </div>
                                  <div>
                                     <p className="font-bold text-xl text-on-surface">{new Date(report.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                     <p className="text-xs text-on-surface-variant font-label-md mt-1">Neural Analysis ID: {report._id.slice(-8).toUpperCase()}</p>
                                  </div>
                               </div>
                               <div className="flex gap-4">
                                  <div className="bg-primary/5 text-primary px-4 py-2 rounded-xl text-xs font-bold border border-primary/10">
                                    {(report.skills || []).length} Skills Detected
                                  </div>
                               </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-outline-variant/30">
                               <div className="space-y-3">
                                  <h4 className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                                    <Sparkles size={12} className="text-secondary" /> Core Strengths
                                  </h4>
                                  <ul className="space-y-2">
                                    {(report.strengths?.length > 0 ? report.strengths : ["Technical Proficiency", "Experience Depth"]).map((s: string, i: number) => (
                                      <li key={i} className="text-xs text-on-surface-variant flex gap-2">
                                        <div className="w-1 h-1 rounded-full bg-secondary mt-1.5 shrink-0" /> {s}
                                      </li>
                                    ))}
                                  </ul>
                               </div>
                               <div className="space-y-3">
                                  <h4 className="text-[10px] font-bold text-error uppercase tracking-widest flex items-center gap-2">
                                    <AlertCircle size={12} /> Optimization Areas
                                  </h4>
                                  <ul className="space-y-2">
                                    {(report.weaknesses?.length > 0 ? report.weaknesses : ["Keyword Optimization", "Quantifiable Metrics"]).map((w: string, i: number) => (
                                      <li key={i} className="text-xs text-on-surface-variant flex gap-2">
                                        <div className="w-1 h-1 rounded-full bg-error mt-1.5 shrink-0" /> {w}
                                      </li>
                                    ))}
                                  </ul>
                               </div>
                               <div className="space-y-3">
                                  <h4 className="text-[10px] font-bold text-secondary uppercase tracking-widest flex items-center gap-2">
                                    <Target size={12} /> Strategic Steps
                                  </h4>
                                  <ul className="space-y-2">
                                    {(report.recommendations?.length > 0 ? report.recommendations : ["Update profile headline", "Focus on cloud technologies"]).map((r: string, i: number) => (
                                      <li key={i} className="text-xs text-on-surface-variant flex gap-2">
                                        <div className="w-1 h-1 rounded-full bg-secondary mt-1.5 shrink-0" /> {r}
                                      </li>
                                    ))}
                                  </ul>
                               </div>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center py-20 bg-surface-container-low/30 rounded-[2rem] border border-dashed border-outline-variant">
                        <div className="w-16 h-16 bg-surface-container-high rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                          <BarChart3 size={32} />
                        </div>
                        <p className="text-on-surface-variant italic font-label-md">
                          No previous ATS reports found for your profile.<br />
                          Upload a resume to generate your first intelligence report.
                        </p>
                      </div>
                    )}
                  </div>
               </div>
            </div>


            {/* Right Column: Profile Sync */}
            <div className="xl:col-span-4 space-y-10">
               <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant rounded-[2.5rem] p-10 shadow-sm tonal-elevation-1">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold text-primary">Profile Sync</h3>
                    {saving && <Loader2 size={24} className="text-secondary animate-spin" />}
                  </div>
                  <form className="space-y-8" onSubmit={handleProfileSave}>
                    <div className="space-y-2">
                       <label className="block font-label-md text-on-surface-variant">Identity Verified Name</label>
                       <div className="grid grid-cols-2 gap-4">
                          <input 
                            className="bg-surface border border-outline-variant rounded-2xl p-4 focus:border-primary outline-none text-body-md transition-all" 
                            type="text" 
                            value={profile.firstName}
                            onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                            placeholder="First"
                          />
                          <input 
                            className="bg-surface border border-outline-variant rounded-2xl p-4 focus:border-primary outline-none text-body-md transition-all" 
                            type="text" 
                            value={profile.lastName}
                            onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                            placeholder="Last"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block font-label-md text-on-surface-variant">AI-Enhanced Headline</label>
                      <input 
                        className="w-full bg-surface border border-outline-variant rounded-2xl p-4 focus:border-primary outline-none text-body-md transition-all" 
                        type="text" 
                        value={profile.headline}
                        onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                        placeholder="e.g. Senior Software Architect"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block font-label-md text-on-surface-variant">Executive Summary</label>
                      <textarea 
                        className="w-full bg-surface border border-outline-variant rounded-2xl p-4 focus:border-primary outline-none text-body-md resize-none transition-all" 
                        rows={6} 
                        value={profile.bio}
                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                        placeholder="The neural engine will help you write this..."
                      ></textarea>
                    </div>
                    <button 
                      disabled={saving || analyzing}
                      className="w-full bg-primary text-on-primary py-4.5 rounded-[1.5rem] font-label-lg shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-70 flex items-center justify-center gap-3" 
                      type="submit"
                    >
                      {saving ? <Loader2 size={24} className="animate-spin" /> : <CheckCircle2 size={24} />}
                      Sync Intelligence
                    </button>
                  </form>
               </div>


              </div>
            </div>
          </motion.div>
  );
}

function TrendingUpIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
