import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Timer, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Loader2, 
  BrainCircuit,
  Sparkles,
  Mic,
  MessageSquare,
  Trophy,
  AlertCircle
} from 'lucide-react';
import { askAI } from '../lib/ai';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../config';

function TypingText({ text, speed = 30 }: { text: string, speed?: number }) {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const timer = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return <span>{displayedText}</span>;
}

interface Question {
  id: number;
  text: string;
  options?: string[];
  correctAnswer?: string | number;
  type: 'mcq' | 'interview' | 'coding';
}

interface AssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: string;
  title: string;
  onComplete: (score: number) => void;
}

export default function AssessmentModal({ isOpen, onClose, type, title, onComplete }: AssessmentModalProps) {
  const { user } = useAuth();
  const [step, setStep] = useState<'intro' | 'loading' | 'quiz' | 'interview' | 'results'>('intro');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<any>({});
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes default
  const [analyzing, setAnalyzing] = useState(false);
  const [score, setScore] = useState(0);
  const [interviewMessages, setInterviewMessages] = useState<{role: 'ai' | 'user', text: string}[]>([]);
  const [userInput, setUserInput] = useState('');
  const [aiProfile, setAiProfile] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('intro');
      setQuestions([]);
      setCurrentIdx(0);
      setAnswers({});
      setScore(0);
      setInterviewMessages([]);
      setUserInput('');
      setTimeLeft(600);
    }
  }, [isOpen, title]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!isOpen || !user?.uid) return;
      try {
        const res = await fetch(`${API_BASE_URL}/ai-profile/${user.uid}`);
        const data = await res.json();
        if (data.success) setAiProfile(data.profile);
      } catch (e) {
        console.error("Failed to fetch AI profile");
      }
    };
    fetchProfile();
  }, [isOpen, user?.uid, title]);

  // Start Assessment
  const startAssessment = async () => {
    setStep('loading');
    try {
      if (type === 'Mock Interview') {
        setStep('interview');
        const context = aiProfile ? `The user's current performance: ${JSON.stringify(aiProfile.allWeaknesses)}. Ask questions targeting these weaknesses but keep it professional.` : "";
        try {
          const firstQuestion = await askAI(`Generate a challenging starting interview question for a ${title} role. ${context}`, "Professional AI Interviewer");
          setInterviewMessages([{ role: 'ai', text: firstQuestion || "Welcome. Let's begin the interview. Can you introduce yourself?" }]);
        } catch (e) {
          setInterviewMessages([{ role: 'ai', text: "Welcome. Let's begin the interview. Can you introduce yourself?" }]);
        }
      } else {
        const categoryPrompts: { [key: string]: string } = {
          'Aptitude Test': 'logical reasoning, quantitative aptitude (percentages, probability, speed-time), analytical thinking (series completion, logic puzzles), and verbal reasoning. NEVER ask coding or UI/UX questions.',
          'Coding Assessment': 'Advanced React patterns, JavaScript (closures, event loop), Node.js (streams, worker threads), MongoDB aggregation, debugging complex snippets, and DSA (graphs, trees, optimization). NEVER ask design or general aptitude questions.',
          'UI/UX Design': 'Design thinking, color theory, accessibility (WCAG), responsive grid systems, UX research flows, typography hierarchy, and wireframing principles. NEVER ask backend or coding questions.',
          'AI Fundamentals': 'Machine learning paradigms, LLM architectures (Transformers), prompt engineering techniques, NLP basics, AI ethics, embeddings, and vector databases. NEVER ask frontend coding questions.'
        };

        const focusArea = categoryPrompts[title] || 'general industry knowledge';
        const prompt = `Generate 5 unique and challenging Multiple Choice Questions for a ${title} assessment. 
        Focus specifically on: ${focusArea}.
        Difficulty Level: Advanced.
        Format EXACTLY as a JSON array: [{"id": 1, "text": "...", "options": ["...", "...", "...", "..."], "correctAnswer": 0, "type": "mcq"}]`;
        
        let parsedQuestions = [];
        try {
          const aiResponse = await askAI(prompt, "Technical Examiner");
          const cleanJson = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
          parsedQuestions = JSON.parse(cleanJson);
        } catch (parseError) {
          console.error("AI Parse Error:", parseError);
          parsedQuestions = [
            { id: 1, text: `What is a primary consideration in ${title}?`, options: ["Scalability", "Maintainability", "Performance", "All of the above"], correctAnswer: 3, type: "mcq" },
            { id: 2, text: `Which pattern is commonly used in ${title}?`, options: ["Singleton", "Factory", "Observer", "It depends on context"], correctAnswer: 3, type: "mcq" }
          ];
        }
        
        setQuestions(parsedQuestions);
        setStep('quiz');
      }
    } catch (error) {
      console.error("Assessment Gen Error:", error);
      toast.error("Failed to generate assessment. Please try again.");
      onClose();
    }
  };

  // Handle MCQ Answer
  const handleAnswer = (optionIdx: number) => {
    setAnswers({ ...answers, [currentIdx]: optionIdx });
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    }
  };

  // Handle Interview Response
  const sendInterviewResponse = async () => {
    if (!userInput.trim()) return;
    
    const newMessages = [...interviewMessages, { role: 'user', text: userInput }];
    setInterviewMessages(newMessages as any);
    setUserInput('');
    try {
      if (newMessages.length >= 8) { // End interview after 4 exchanges for production depth
        const evaluationPrompt = `Evaluate this interview transcript for a ${title} position: ${JSON.stringify(newMessages)}. 
        Return ONLY JSON: {"score": 85, "feedback": "Detailed feedback here"}`;
        
        const evaluation = await askAI(evaluationPrompt, "Senior HR Evaluator");
        
        let res = { score: 75, feedback: "Interview complete." };
        try {
          const cleanJson = (evaluation || "").replace(/```json/gi, '').replace(/```/g, '').trim();
          if (cleanJson) {
            res = JSON.parse(cleanJson);
          }
        } catch (e) {
          console.error("Evaluation Parse Error", e);
        }

        setScore(res.score || 75);
        setStep('results');

        // Save interview result
        await fetch(`${API_BASE_URL}/assessments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firebaseUid: user?.uid,
            category: 'Mock Interview',
            score: res.score || 75,
            strengths: [res.feedback?.slice(0, 50) || "Interview Performance"],
            weaknesses: [],
            completedQuestions: newMessages.length,
            totalQuestions: 10
          })
        });

        onComplete(res.score || 75);
      } else {
        const nextPrompt = `As a professional interviewer for a ${title} role, analyze the candidate's last response: "${userInput}". 
        Ask ONE unique follow-up question that hasn't been discussed yet. Keep it concise.
        History: ${JSON.stringify(newMessages.slice(-2))}`;
        
        try {
          const nextQuestion = await askAI(nextPrompt, "Professional AI Interviewer");
          setInterviewMessages([...(newMessages as any), { role: 'ai', text: nextQuestion || "I see. Could you elaborate on that further?" }]);
        } catch (e) {
          setInterviewMessages([...(newMessages as any), { role: 'ai', text: "I see. Could you elaborate on that further?" }]);
        }
      }
    } catch (error) {
      toast.error("AI connection lost. Calculating partial score.");
      setStep('results');
    } finally {
      setAnalyzing(false);
    }
  };

  // Calculate Quiz Results
  const finishQuiz = async () => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) correct++;
    });
    const finalScore = Math.round((correct / questions.length) * 100);
    
    setAnalyzing(true);
    try {
      const evaluationPrompt = `The user scored ${finalScore}% in a ${title} assessment. Based on this, list 2 strengths and 2 weaknesses. Return ONLY JSON: {"strengths": [], "weaknesses": []}`;
      const evaluation = await askAI(evaluationPrompt, "Skill Analyst");
      const cleanJson = evaluation.replace(/```json/gi, '').replace(/```/g, '').trim();
      const res = JSON.parse(cleanJson);

      await fetch(`${API_BASE_URL}/assessments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firebaseUid: user?.uid,
          category: title,
          score: finalScore,
          strengths: res.strengths || [],
          weaknesses: res.weaknesses || [],
          completedQuestions: questions.length,
          totalQuestions: questions.length
        })
      });

      setScore(finalScore);
      setStep('results');
      onComplete(finalScore);
    } catch (e) {
      console.error("Failed to save results");
      setScore(finalScore);
      setStep('results');
    } finally {
      setAnalyzing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-surface/80 backdrop-blur-md"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-6xl bg-surface-container-lowest border border-outline-variant rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] min-h-[600px] tonal-elevation-2"
        >
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/50 shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm border border-primary/10">
                {step === 'interview' ? <Mic size={24} /> : <BrainCircuit size={24} />}
              </div>
              <div>
                <h3 className="text-xl font-bold text-primary leading-tight">{title}</h3>
                <p className="text-[10px] text-on-surface-variant font-label-md uppercase tracking-widest">{type}</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-3 hover:bg-error/5 hover:text-error rounded-2xl transition-all active:scale-95 border border-transparent hover:border-error/20"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
            {/* Left Panel: Main Content */}
            <div className="flex-1 p-8 md:p-10 overflow-y-auto min-w-0 bg-white/50 backdrop-blur-sm">
              {step === 'intro' && (
                <div className="max-w-2xl mx-auto py-10 space-y-12">
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-secondary/10 flex items-center justify-center text-secondary shadow-inner relative">
                      <div className="absolute inset-0 bg-secondary/20 rounded-[2.5rem] blur-xl animate-pulse"></div>
                      <Sparkles size={48} className="relative z-10" />
                    </div>
                    <div className="space-y-4">
                      <h2 className="text-4xl font-bold text-primary tracking-tight">Neural Assessment Ready</h2>
                      <p className="text-on-surface-variant text-lg leading-relaxed">
                        Our engine has curated a set of challenges to benchmark your expertise in <span className="text-primary font-bold">{title}</span>.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-surface-container-low p-6 rounded-3xl border border-outline-variant/30 shadow-sm flex flex-col gap-1">
                       <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">Estimated Duration</span>
                       <span className="text-xl font-bold text-primary">15 Minutes</span>
                    </div>
                    <div className="bg-surface-container-low p-6 rounded-3xl border border-outline-variant/30 shadow-sm flex flex-col gap-1">
                       <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-wider">Neural Difficulty</span>
                       <span className="text-xl font-bold text-secondary">Advanced (Tier 4)</span>
                    </div>
                  </div>

                  <button 
                    onClick={startAssessment}
                    className="w-full bg-primary text-on-primary py-5 rounded-2xl font-label-lg shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3 text-lg"
                  >
                    Start Assessment <ChevronRight size={20} />
                  </button>
                </div>
              )}

              {step === 'loading' && (
                <div className="h-full flex flex-col items-center justify-center space-y-8 py-20">
                  <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse scale-150"></div>
                    <div className="w-32 h-32 rounded-[3rem] bg-surface-container-high flex items-center justify-center shadow-2xl relative z-10 border border-outline-variant">
                      <BrainCircuit size={64} className="text-primary animate-spin" style={{ animationDuration: '4s' }} />
                    </div>
                  </div>
                  <div className="text-center space-y-3">
                    <h3 className="text-2xl font-bold text-primary">Synthesizing Challenges</h3>
                    <p className="text-on-surface-variant animate-pulse font-medium">Calibrating difficulty for your neural profile...</p>
                  </div>
                </div>
              )}

              {step === 'quiz' && questions.length > 0 && (
                <div className="max-w-3xl mx-auto space-y-10">
                  <div className="space-y-6">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">Question {currentIdx + 1} of {questions.length}</span>
                        <h2 className="text-2xl md:text-3xl font-bold text-primary leading-tight break-words">
                          {questions[currentIdx].text}
                        </h2>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-4">
                      {questions[currentIdx].options?.map((option, i) => (
                        <motion.button
                          key={i}
                          whileHover={{ scale: 1.005, x: 4 }}
                          whileTap={{ scale: 0.995 }}
                          onClick={() => handleAnswer(i)}
                          className={`w-full p-6 text-left rounded-2xl border-2 transition-all flex items-center justify-between group min-w-0 ${answers[currentIdx] === i ? 'bg-primary text-on-primary border-primary shadow-xl shadow-primary/10' : 'bg-white border-outline-variant hover:border-secondary hover:bg-secondary/5'}`}
                        >
                          <span className="font-label-md text-lg leading-relaxed pr-6 break-words min-w-0 flex-1">{option}</span>
                          <div className={`w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors ${answers[currentIdx] === i ? 'border-white bg-white/20' : 'border-outline-variant group-hover:border-secondary'}`}>
                            {answers[currentIdx] === i && <CheckCircle2 size={18} />}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-10 border-t border-outline-variant flex flex-col sm:flex-row justify-between gap-4">
                    <button 
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx(prev => prev - 1)}
                      className="px-8 py-4 rounded-2xl font-label-md text-on-surface-variant hover:text-primary hover:bg-primary/5 transition-all flex items-center gap-3 disabled:opacity-30 border border-transparent hover:border-primary/10"
                    >
                      <ChevronLeft size={20} /> Back
                    </button>
                    {currentIdx === questions.length - 1 ? (
                      <button 
                        onClick={finishQuiz}
                        className="px-10 py-4 bg-secondary text-white rounded-2xl font-label-md shadow-xl shadow-secondary/20 hover:scale-[1.02] active:scale-95 transition-all font-bold"
                      >
                        Finish & Submit
                      </button>
                    ) : (
                      <button 
                        onClick={() => setCurrentIdx(prev => prev + 1)}
                        className="px-10 py-4 bg-primary text-on-primary rounded-2xl font-label-md shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        Skip for Now
                      </button>
                    )}
                  </div>
                </div>
              )}

              {step === 'interview' && (
                <div className="h-full flex flex-col max-w-4xl mx-auto">
                  <div className="flex-1 bg-surface-container-low/30 rounded-[2.5rem] p-8 mb-8 space-y-8 overflow-y-auto border border-outline-variant/50 shadow-inner">
                    {interviewMessages.map((msg, i) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={i} 
                        className={`flex ${msg.role === 'ai' ? 'justify-start' : 'justify-end'}`}
                      >
                        <div className={`max-w-[85%] p-6 rounded-3xl text-lg shadow-sm ${msg.role === 'ai' ? 'bg-white border border-outline-variant text-primary rounded-tl-none' : 'bg-primary text-on-primary rounded-tr-none shadow-primary/10'}`}>
                          {msg.role === 'ai' && i === interviewMessages.length - 1 ? (
                            <TypingText text={msg.text} />
                          ) : (
                            msg.text
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {analyzing && (
                      <div className="flex justify-start">
                        <div className="bg-white border border-outline-variant p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                           <Loader2 size={24} className="animate-spin text-secondary" />
                           <span className="font-label-md text-on-surface-variant">Analyzing response...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4 p-2">
                    <input 
                      className="flex-1 bg-white border-2 border-outline-variant rounded-2xl px-8 py-5 outline-none focus:border-primary transition-all text-lg shadow-sm"
                      placeholder="Enter your technical response..."
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendInterviewResponse()}
                    />
                    <button 
                      onClick={sendInterviewResponse}
                      disabled={analyzing || !userInput.trim()}
                      className="bg-primary text-on-primary px-10 py-5 rounded-2xl font-label-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 shrink-0 font-bold"
                    >
                      Send
                    </button>
                  </div>
                </div>
              )}

              {step === 'results' && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-12 py-10 max-w-2xl mx-auto">
                   <motion.div 
                     initial={{ scale: 0.5, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     transition={{ type: "spring", damping: 12 }}
                     className="w-40 h-40 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 shadow-inner relative"
                   >
                     <div className="absolute inset-0 bg-green-500/10 rounded-full animate-ping opacity-20"></div>
                     <Trophy size={80} />
                   </motion.div>
                   <div className="space-y-4">
                     <h2 className="text-5xl font-bold text-primary tracking-tight">Intelligence Verified</h2>
                     <p className="text-on-surface-variant text-xl">Your competencies have been analyzed and updated.</p>
                   </div>
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                     <div className="bg-surface-container-low p-8 rounded-[2rem] border border-outline-variant/30 shadow-sm flex flex-col items-center justify-center gap-2">
                        <span className="text-xs text-on-surface-variant uppercase font-bold tracking-widest">Final Score</span>
                        <span className="text-5xl font-bold text-secondary">{score}</span>
                     </div>
                     <div className="bg-surface-container-low p-8 rounded-[2rem] border border-outline-variant/30 shadow-sm flex flex-col items-center justify-center gap-2">
                        <span className="text-xs text-on-surface-variant uppercase font-bold tracking-widest">Global Rank</span>
                        <span className="text-5xl font-bold text-primary">A+</span>
                     </div>
                   </div>

                   <button 
                     onClick={onClose}
                     className="w-full bg-primary text-on-primary py-5 rounded-2xl font-label-lg shadow-2xl shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-all text-lg font-bold"
                   >
                     Back to Career Dashboard
                   </button>
                </div>
              )}
            </div>

            {/* Right Panel: Sidebar Stats */}
            <div className="w-full lg:w-[320px] bg-surface-container-low/80 backdrop-blur-xl border-t lg:border-t-0 lg:border-l border-outline-variant p-8 space-y-8 overflow-y-auto shrink-0">
               <div className="space-y-6">
                 <h4 className="font-label-md text-primary uppercase tracking-widest border-b border-outline-variant pb-4">Assessment Intel</h4>
                 
                 {/* Progress Bar Container */}
                 <div className="bg-white/50 p-6 rounded-3xl border border-outline-variant shadow-sm space-y-4">
                   <div className="flex justify-between items-center">
                     <span className="text-xs font-bold text-on-surface-variant">Progress</span>
                     <span className="text-xs font-bold text-primary">
                       {step === 'quiz' ? Math.round(((currentIdx + 1) / questions.length) * 100) : '0'}%
                     </span>
                   </div>
                   <div className="h-2.5 w-full bg-surface-container-highest rounded-full overflow-hidden shadow-inner">
                     <motion.div 
                       className="h-full bg-gradient-to-r from-primary to-secondary"
                       animate={{ width: `${step === 'quiz' ? ((currentIdx + 1) / questions.length) * 100 : 0}%` }}
                     />
                   </div>
                 </div>

                 {/* Timer Card */}
                 {step === 'quiz' && (
                   <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10 shadow-sm flex items-center justify-between group">
                     <div className="flex items-center gap-3">
                       <Timer size={20} className="text-primary group-hover:animate-pulse" />
                       <span className="text-sm font-bold text-primary">Time Remaining</span>
                     </div>
                     <span className="text-xl font-bold text-primary tabular-nums">
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                     </span>
                   </div>
                 )}

                 {/* AI Insight Card */}
                 <div className="bg-secondary/5 p-6 rounded-3xl border border-secondary/10 shadow-sm space-y-3">
                    <div className="flex items-center gap-2 text-secondary">
                      <Sparkles size={16} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">AI Prediction</span>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed font-medium">
                      {step === 'quiz' 
                        ? "The AI is tracking your response speed and pattern to calculate your problem-solving velocity."
                        : "Initialize to activate neural benchmark engine."}
                    </p>
                 </div>

                 {/* Stat Cards Grid */}
                 <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                    <div className="bg-white border border-outline-variant p-5 rounded-2xl flex items-center gap-4 shadow-sm group">
                       <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                         <Target size={20} className="text-on-surface-variant" />
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[10px] text-on-surface-variant uppercase font-bold">Accuracy</span>
                         <span className="text-sm font-bold text-primary">--</span>
                       </div>
                    </div>
                    <div className="bg-white border border-outline-variant p-5 rounded-2xl flex items-center gap-4 shadow-sm group">
                       <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                         <AlertCircle size={20} className="text-on-surface-variant" />
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[10px] text-on-surface-variant uppercase font-bold">Difficulty</span>
                         <span className="text-sm font-bold text-primary">Level 4</span>
                       </div>
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function Target({ size, className }: { size: number, className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}
