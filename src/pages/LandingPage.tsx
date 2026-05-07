import { Building2, Terminal, Zap, TrendingUp, CheckCircle, BookmarkPlus, ArrowRight, Star, ShieldCheck, Cpu, Globe, Users, Briefcase, FileText, ChevronDown, LogOut, LayoutDashboard, BrainCircuit } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

export default function LandingPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };
  return (
    <div className="bg-background text-on-surface font-body-md antialiased min-h-screen selection:bg-secondary/30">
      {/* TopNavBar */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-card h-16">
        <div className="flex justify-between items-center w-full px-6 md:px-12 h-full max-w-[1280px] mx-auto">
          <div className="flex items-center gap-8 lg:gap-12">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Cpu className="text-white" size={18} />
              </div>
              <span className="font-h3 text-[1.25rem] font-bold text-primary tracking-tight">CareerEdge</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <Link to="/" className="text-on-surface-variant font-label-md hover:text-secondary transition-colors cursor-pointer">Home</Link>
              <a href="#about" className="text-on-surface-variant font-label-md hover:text-secondary transition-colors cursor-pointer">About</a>
              
              {isAuthenticated && user?.role === 'candidate' && (
                <>
                  <Link to="/matches" className="text-secondary font-label-md py-2 relative after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-secondary after:rounded-full cursor-pointer transition-colors">Jobs</Link>
                  <Link to="/resume" className="text-on-surface-variant font-label-md hover:text-secondary transition-colors cursor-pointer">My Resume</Link>
                </>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="h-6 w-px bg-outline-variant/50 hidden sm:block"></div>
            
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="hidden sm:block px-4 py-2 text-on-surface font-label-md hover:text-secondary transition-colors cursor-pointer">Sign In</Link>
                <Link to="/signup" className="bg-primary text-on-primary px-6 py-2.5 rounded-xl font-label-md hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer flex items-center gap-2">
                  Create Account <ArrowRight size={16} />
                </Link>
              </>
            ) : (
              <div className="relative">
                <button 
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 hover:bg-surface-container px-3 py-1.5 rounded-xl transition-colors"
                >
                  <img src={user?.avatar} alt="Profile" className="w-8 h-8 rounded-full border border-outline-variant object-cover" />
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-label-md text-on-surface leading-none">{user?.name}</p>
                    <p className="text-xs text-on-surface-variant capitalize">{user?.role}</p>
                  </div>
                  <ChevronDown size={16} className="text-on-surface-variant ml-1" />
                </button>
                
                {showDropdown && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl py-2 animate-fade-in-up z-50">
                    <div className="px-4 py-2 border-b border-outline-variant/50 mb-2">
                      <p className="font-label-md text-on-surface">{user?.name}</p>
                      <p className="text-xs text-on-surface-variant truncate">{user?.email}</p>
                    </div>
                    
                    <Link to={user?.role === 'recruiter' ? '/recruiter' : '/dashboard'} className="flex items-center gap-3 px-4 py-2 text-sm text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors">
                      <LayoutDashboard size={16} /> Dashboard
                    </Link>
                    
                    {user?.role === 'candidate' ? (
                      <>
                        <Link to="/matches" className="flex items-center gap-3 px-4 py-2 text-sm text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors">
                          <Briefcase size={16} /> Job Matches
                        </Link>
                        <Link to="/resume" className="flex items-center gap-3 px-4 py-2 text-sm text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors">
                          <FileText size={16} /> My Profile
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link to="/recruiter" className="flex items-center gap-3 px-4 py-2 text-sm text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors">
                          <Users size={16} /> Candidates
                        </Link>
                      </>
                    )}
                    
                    <div className="h-px bg-outline-variant/50 my-2"></div>
                    
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-error hover:bg-error/10 transition-colors text-left">
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="pt-16 overflow-hidden">
        {/* Hero Section */}
        <section className="relative pt-16 pb-20 md:py-24 bg-surface min-h-[80vh] flex items-center border-b border-outline-variant/30">
          {/* Ambient Glow Effects */}
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-secondary/10 dark:bg-secondary/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none animate-pulse-glow"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary/10 dark:bg-primary/20 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/3 pointer-events-none"></div>

          <div className="max-w-[1280px] w-full mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="w-full md:w-1/2 space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-secondary text-sm font-label-md mb-2">
                <SparklesIcon /> CareerEdge Engine v2.0 Live
              </div>
              <h1 className="font-h1 text-primary">
                Accelerate Your<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">Professional Evolution.</span>
              </h1>
              <p className="font-body-lg text-on-surface-variant max-w-[90%] leading-relaxed">
                CareerEdge AI combines deep industry data with cutting-edge neural networks to match top talent with their next career-defining role.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <a href="#opportunity-ecosystem" className="bg-primary text-on-primary px-8 py-3.5 rounded-xl font-label-md shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:scale-95 transition-all text-center">
                  Start Your Journey
                </a>
                <Link to="/matches" className="glass-card text-on-surface px-8 py-3.5 rounded-xl font-label-md hover:bg-surface-container-low hover:-translate-y-0.5 active:scale-95 transition-all text-center flex items-center gap-2">
                  Explore Jobs
                </Link>
              </div>
              <div className="pt-8 flex items-center gap-4 text-on-surface-variant text-sm font-label-md">
                <div className="flex -space-x-3">
                  <div className="w-8 h-8 rounded-full border-2 border-surface bg-surface-container-high"></div>
                  <div className="w-8 h-8 rounded-full border-2 border-surface bg-secondary/50"></div>
                  <div className="w-8 h-8 rounded-full border-2 border-surface bg-primary/50"></div>
                </div>
                <span>Trusted by 500k+ professionals</span>
              </div>
            </div>
            
            <div className="w-full md:w-1/2 relative mt-8 md:mt-0 flex justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="relative w-full max-w-[540px] aspect-square animate-float">
                <div className="absolute inset-0 bg-gradient-to-tr from-secondary/20 to-primary/20 rounded-[2.5rem] transform rotate-6 scale-105 blur-xl"></div>
                <div className="relative w-full h-full rounded-[2rem] overflow-hidden border border-white/20 dark:border-white/10 shadow-2xl glass-card">
                  <img className="w-full h-full object-cover" alt="Professional working" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDt7MB-2-U2mnKFScrZMSGE4QEKLK0emjmmejjm1-EyBTrF1fm-CGEEBB18AdM-10NOFQjdR_t1ZdUVNCHeU5M3SD_l7qr8DfJ2cMCCCuoNSNfJD4gifhFreWcSofXq3XTgwlD51PKJ9_zw81S2jeF13xX0z73nnk5SEsjH8QFsYQJz1GYH18uQq8goestw2-ZefQVyfIpzUulCwXwVov9bMX1x7A0XLHljnK5umoKDGRoYLDrRxgkRow_PyAloFu3jx3pc8hAvlW3Q"/>
                  
                  {/* Floating AI Widget Overlay */}
                  <div className="absolute top-8 -left-6 md:-left-12 glass-card p-4 rounded-2xl shadow-xl flex items-center gap-4 hover:-translate-y-1 transition-transform">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-label-md text-on-surface">Skill Verified</p>
                      <p className="text-xs text-on-surface-variant">Top 5% Candidate</p>
                    </div>
                  </div>

                  <div className="absolute bottom-8 right-8 glass-card p-5 rounded-2xl shadow-xl hover:-translate-y-1 transition-transform">
                    <span className="text-secondary font-h2 leading-none block mb-1">98%</span>
                    <p className="text-xs font-label-md text-on-surface-variant uppercase tracking-wider">AI Match Score</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Company Logos Section */}
        <section className="py-12 bg-surface-container-lowest border-b border-outline-variant/30 overflow-hidden">
          <div className="max-w-[1280px] mx-auto px-6 text-center">
            <p className="text-sm font-label-md text-on-surface-variant uppercase tracking-widest mb-8">Powering hiring at the world's most innovative companies</p>
            <div className="flex flex-wrap justify-center gap-12 md:gap-24 items-center opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
              <span className="font-h3 text-xl font-bold">Vercel</span>
              <span className="font-h3 text-xl font-bold flex items-center gap-1"><Globe size={24}/> Stripe</span>
              <span className="font-h3 text-xl font-bold">Linear</span>
              <span className="font-h3 text-xl font-bold flex items-center gap-1"><Terminal size={24}/> GitHub</span>
              <span className="font-h3 text-xl font-bold">Perplexity</span>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-16 bg-surface relative">
          <div className="max-w-[1280px] mx-auto px-6 md:px-12">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 bg-primary/10 text-primary font-label-sm rounded-full mb-4">THE PROCESS</span>
              <h2 className="font-h2 text-primary">How CareerEdge Works</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant shadow-sm hover:shadow-md transition-all text-center group">
                <div className="w-16 h-16 mx-auto bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all">
                  <FileText size={32} />
                </div>
                <h3 className="font-h3 text-primary mb-3">1. Upload Profile</h3>
                <p className="text-body-sm text-on-surface-variant">Sync your LinkedIn or upload your resume. Our system parses and normalizes your experience instantly.</p>
              </div>
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant shadow-sm hover:shadow-md transition-all text-center group relative mt-0 md:mt-8">
                <div className="absolute top-1/2 -left-4 w-8 h-px bg-outline-variant hidden md:block"></div>
                <div className="w-16 h-16 mx-auto bg-secondary/10 text-secondary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-secondary group-hover:text-white transition-all">
                  <BrainCircuit size={32} />
                </div>
                <h3 className="font-h3 text-primary mb-3">2. AI Skill Analysis</h3>
                <p className="text-body-sm text-on-surface-variant">Neural networks verify your competencies and identify hidden gaps preventing senior-level growth.</p>
                <div className="absolute top-1/2 -right-4 w-8 h-px bg-outline-variant hidden md:block"></div>
              </div>
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant shadow-sm hover:shadow-md transition-all text-center group mt-0 md:mt-16">
                <div className="w-16 h-16 mx-auto bg-tertiary/10 text-tertiary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-tertiary group-hover:text-white transition-all">
                  <Briefcase size={32} />
                </div>
                <h3 className="font-h3 text-primary mb-3">3. Get Matched</h3>
                <p className="text-body-sm text-on-surface-variant">Receive high-conviction job opportunities where your verified skills put you in the top 5% of candidates.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Live Platform Stats */}
        <section className="py-16 bg-surface-container-lowest border-y border-outline-variant/30">
          <div className="max-w-[1280px] mx-auto px-6 md:px-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-outline-variant/30 text-center">
              <div>
                <p className="font-h1 text-primary mb-2 tracking-tight">142k+</p>
                <p className="font-label-sm text-on-surface-variant uppercase tracking-wider">Jobs Posted</p>
              </div>
              <div>
                <p className="font-h1 text-secondary mb-2 tracking-tight">89%</p>
                <p className="font-label-sm text-on-surface-variant uppercase tracking-wider">Interview Rate</p>
              </div>
              <div>
                <p className="font-h1 text-tertiary mb-2 tracking-tight">2.4M</p>
                <p className="font-label-sm text-on-surface-variant uppercase tracking-wider">Skills Verified</p>
              </div>
              <div>
                <p className="font-h1 text-primary mb-2 tracking-tight">10k+</p>
                <p className="font-label-sm text-on-surface-variant uppercase tracking-wider">Companies</p>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid: Featured Jobs & Courses */}
        <section id="opportunity-ecosystem" className="py-20 bg-surface-container-low relative">
          <div className="absolute inset-0 bg-[radial-gradient(#475569_1px,transparent_1px)] dark:bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] dark:opacity-[0.05]"></div>
          <div className="max-w-[1280px] mx-auto px-6 md:px-12 relative z-10">
            <div className="mb-16 md:flex justify-between items-end">
              <div>
                <h2 className="font-h2 text-primary mb-4">Opportunity Ecosystem</h2>
                <p className="text-body-lg text-on-surface-variant max-w-2xl">Curated high-growth roles and personalized skill paths, computed in real-time.</p>
              </div>
              <Link to="/matches" className="hidden md:flex items-center gap-2 text-secondary font-label-md hover:underline">
                View all opportunities <ArrowRight size={16} />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
              {/* Featured Job 1 */}
              <div className="col-span-1 md:col-span-8 bg-surface-container-lowest p-8 rounded-[2rem] tonal-elevation-1 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between cursor-pointer group">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-primary-container to-surface-container-high rounded-2xl flex items-center justify-center text-on-primary-container shadow-inner">
                        <Building2 size={24} />
                      </div>
                      <div>
                        <h3 className="font-h3 text-primary text-xl mb-1 group-hover:text-secondary transition-colors">Senior Product Strategist</h3>
                        <p className="text-body-sm text-on-surface-variant flex items-center gap-2">
                          TechnoCorp <span className="w-1 h-1 rounded-full bg-outline-variant"></span> London, UK
                        </p>
                      </div>
                    </div>
                    <span className="bg-secondary/10 text-secondary border border-secondary/20 text-xs font-label-md px-3 py-1.5 rounded-full">Remote</span>
                  </div>
                  <p className="text-body-md text-on-surface-variant mb-8 leading-relaxed max-w-3xl">Lead cross-functional teams in developing market-disrupting SaaS solutions for the fintech sector. Work directly with the executive team to define product vision and GTM strategy. Requires 5+ years experience in B2B SaaS.</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/30 pt-6">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 bg-surface-container rounded-lg font-label-sm text-on-surface-variant">Product Management</span>
                    <span className="px-3 py-1.5 bg-surface-container rounded-lg font-label-sm text-on-surface-variant">Strategy</span>
                  </div>
                  <span className="text-primary font-label-md font-bold">$180k - $240k</span>
                </div>
              </div>

              {/* Trending Course */}
              <div className="col-span-1 md:col-span-4 bg-gradient-to-br from-primary to-secondary text-white p-8 rounded-[2rem] shadow-xl relative overflow-hidden hover:-translate-y-1.5 transition-all duration-300 group">
                <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-label-md mb-6 border border-white/10">
                      <Star size={12} className="fill-white" /> Featured Course
                    </div>
                    <h3 className="font-h2 text-white mb-3 leading-tight">AI for<br/>Executives</h3>
                    <p className="text-body-sm text-white/80 mb-8 leading-relaxed">Master the fundamentals of generative AI and strategic implementation in enterprise settings.</p>
                  </div>
                  <div>
                    <button className="w-full bg-white text-primary px-6 py-3.5 rounded-xl font-label-md hover:bg-surface active:scale-95 transition-all shadow-lg">Enroll Now</button>
                  </div>
                </div>
                <Zap size={160} className="absolute -bottom-8 -right-8 opacity-10 text-white transform rotate-12 group-hover:scale-110 transition-transform duration-500" />
              </div>

              {/* Stats / Small Card */}
              <div className="col-span-1 md:col-span-4 bg-surface-container-lowest p-8 rounded-[2rem] tonal-elevation-1 hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center justify-center text-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <TrendingUp size={48} className="text-secondary mb-4 group-hover:scale-110 transition-transform" />
                <span className="font-h1 text-primary tracking-tight mb-2">2.4k+</span>
                <p className="text-body-sm text-on-surface-variant font-medium">New AI-verified positions posted today</p>
              </div>

              {/* Featured Job 2 */}
              <div className="col-span-1 md:col-span-8 bg-surface-container-lowest p-8 rounded-[2rem] tonal-elevation-1 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer group">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-tertiary/20 to-surface-container-high rounded-2xl flex items-center justify-center text-tertiary shadow-inner border border-tertiary/10">
                      <Terminal size={24} />
                    </div>
                    <div>
                      <h3 className="font-h3 text-primary text-xl mb-1 group-hover:text-secondary transition-colors">Full Stack Engineer (L5)</h3>
                      <p className="text-body-sm text-on-surface-variant flex items-center gap-2">
                        Innovate AI <span className="w-1 h-1 rounded-full bg-outline-variant"></span> San Francisco, CA
                      </p>
                    </div>
                  </div>
                  <button className="text-outline-variant hover:text-secondary transition-colors p-2 hover:bg-secondary/10 rounded-full"><BookmarkPlus size={24} /></button>
                </div>
                <p className="text-body-md text-on-surface-variant mb-8 leading-relaxed max-w-3xl">Build the core infrastructure for our next-gen career coaching engine using React, Node.js, and Python. You will architect scalable microservices and implement real-time AI inference models. Competitive equity package included.</p>
                <div className="flex justify-between items-center border-t border-outline-variant/30 pt-6">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 bg-surface-container rounded-lg font-label-sm text-on-surface-variant">React</span>
                    <span className="px-3 py-1.5 bg-surface-container rounded-lg font-label-sm text-on-surface-variant">Node.js</span>
                    <span className="px-3 py-1.5 bg-surface-container rounded-lg font-label-sm text-on-surface-variant">Python</span>
                  </div>
                  <span className="text-primary font-label-md font-bold">$160k - $220k</span>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center md:hidden">
              <Link to="/matches" className="inline-flex items-center gap-2 text-secondary font-label-md bg-secondary/10 px-6 py-3 rounded-xl">
                View all opportunities <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* Storytelling / Features Section */}
        <section className="py-20 bg-surface">
          <div className="max-w-[1280px] mx-auto px-6 md:px-12">
            <div className="flex flex-col lg:flex-row gap-16 items-center">
              <div className="w-full lg:w-1/2">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/5 rounded-[2.5rem] transform -rotate-3 scale-105"></div>
                  <img className="relative rounded-[2rem] w-full object-cover shadow-2xl z-10 border border-outline-variant/20" alt="Collaboration" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1C7GPelsgWKtXapSXMZwLUbYwzO0QuE5H8VUDuP3RDmxsv-qSTM5Wx_C9cd9GWsYO8v4TAmCxUq0DN4aucSiGwcR532kXFTzVrz-5hsL89FTYM6SSgfQPPEzSxr1wkTdcHNaAC-Puu1hUh7Qihd3P_bwuh14YzERWpVCrv0osWsLjhnzJow15IITlH58BLBhQWDBB7WJWbANGboWOX-YI_ECZ33k4tEB3bE0jmJAcP8FiUgeqn6jHteXQv4q2lMuGsvERVdXjbIWS"/>
                  
                  {/* Floating Elements for Premium Feel */}
                  <div className="absolute -bottom-8 -right-8 glass-card p-6 rounded-2xl z-20 shadow-xl max-w-[240px] animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                        <TrendingUp size={20} />
                      </div>
                      <span className="font-h3 text-lg text-primary">+45%</span>
                    </div>
                    <p className="text-xs font-label-md text-on-surface-variant leading-relaxed">Increase in interview callback rates using our AI optimizer.</p>
                  </div>
                </div>
              </div>
              <div className="w-full lg:w-1/2 space-y-8">
                <div>
                  <span className="inline-block px-3 py-1 bg-secondary/10 text-secondary font-label-sm rounded-full mb-4">THE PLATFORM</span>
                  <h2 className="font-h2 text-primary leading-tight">The Architecture of<br/>Career Success</h2>
                </div>
                <p className="text-body-lg text-on-surface-variant leading-relaxed">
                  At CareerEdge AI, we believe professional growth shouldn't be a game of chance. By leveraging massive datasets and personalized behavioral analytics, we provide the definitive blueprints for upward mobility in tech.
                </p>
                <div className="space-y-6 pt-4">
                  <div className="flex items-start gap-4 group">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center shrink-0 group-hover:bg-secondary/10 group-hover:text-secondary transition-colors">
                      <ShieldCheck size={24} className="text-on-surface-variant group-hover:text-secondary" />
                    </div>
                    <div>
                      <h4 className="font-label-lg text-primary mb-1">Algorithmic Resume Optimization</h4>
                      <p className="text-body-sm text-on-surface-variant">Our LLMs analyze job descriptions and perfectly align your verified skills to bypass automated ATS filters.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 group">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center shrink-0 group-hover:bg-secondary/10 group-hover:text-secondary transition-colors">
                      <Cpu size={24} className="text-on-surface-variant group-hover:text-secondary" />
                    </div>
                    <div>
                      <h4 className="font-label-lg text-primary mb-1">Data-Driven Skill Gaps</h4>
                      <p className="text-body-sm text-on-surface-variant">Identify exactly which certifications or frameworks are separating you from senior-level compensation tiers.</p>
                    </div>
                  </div>
                </div>
                <div className="pt-4">
                  <Link to="/signup" className="bg-surface-container-lowest border border-outline-variant text-primary px-8 py-3.5 rounded-xl font-label-md hover:bg-surface-container-low hover:-translate-y-0.5 active:scale-95 transition-all shadow-sm inline-flex items-center gap-2">
                    View Platform Features <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recruiter Benefits Section */}
        <section id="hiring" className="py-20 bg-surface-container-low border-b border-outline-variant/30">
          <div className="max-w-[1280px] mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center gap-16">
            <div className="w-full md:w-1/2 space-y-8">
              <div>
                <span className="inline-block px-3 py-1 bg-tertiary/10 text-tertiary font-label-sm rounded-full mb-4">FOR ENTERPRISE</span>
                <h2 className="font-h2 text-primary leading-tight">Hire top 1% talent<br/>with AI precision.</h2>
              </div>
              <p className="text-body-lg text-on-surface-variant leading-relaxed">
                Replace manual screening with intelligent candidate ranking. Our engine evaluates hard skills, soft skills, and cultural fit simultaneously.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-4">
                <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant shadow-sm hover:-translate-y-1 transition-transform">
                  <div className="text-tertiary mb-3"><TrendingUp size={24}/></div>
                  <h4 className="font-label-md text-on-surface mb-1">3x Faster Hiring</h4>
                  <p className="text-xs text-on-surface-variant">Reduce time-to-hire significantly.</p>
                </div>
                <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant shadow-sm hover:-translate-y-1 transition-transform">
                  <div className="text-tertiary mb-3"><Users size={24}/></div>
                  <h4 className="font-label-md text-on-surface mb-1">Zero Bias Matching</h4>
                  <p className="text-xs text-on-surface-variant">Pure skill-based evaluations.</p>
                </div>
              </div>
              <div className="pt-4">
                <Link to="/signup?role=recruiter" className="text-tertiary font-label-md inline-flex items-center gap-2 hover:underline">
                  Explore Recruiter Tools <ArrowRight size={18} />
                </Link>
              </div>
            </div>
            <div className="w-full md:w-1/2">
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant shadow-xl relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-tertiary/20 rounded-full blur-[40px] pointer-events-none"></div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-label-lg text-primary">Top Matches: Sr Frontend</h3>
                  <span className="text-xs text-on-surface-variant bg-surface-container py-1 px-2 rounded-md">Real-time</span>
                </div>
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-xl border border-outline-variant/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20"></div>
                      <div>
                        <p className="font-label-sm text-on-surface">Alex Rivers</p>
                        <p className="text-[10px] text-on-surface-variant">React, Next.js</p>
                      </div>
                    </div>
                    <span className="text-secondary font-bold text-sm">98% Match</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/50 opacity-80">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary/20"></div>
                      <div>
                        <p className="font-label-sm text-on-surface">Sam Chen</p>
                        <p className="text-[10px] text-on-surface-variant">Vue, TypeScript</p>
                      </div>
                    </div>
                    <span className="text-secondary font-bold text-sm">94% Match</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/50 opacity-60">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-tertiary/20"></div>
                      <div>
                        <p className="font-label-sm text-on-surface">Jordan Lee</p>
                        <p className="text-[10px] text-on-surface-variant">React, Redux</p>
                      </div>
                    </div>
                    <span className="text-secondary font-bold text-sm">89% Match</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hiring Intelligence Section */}
        <section className="py-20 bg-surface overflow-hidden">
          <div className="max-w-[1280px] mx-auto px-6 md:px-12">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <div className="order-2 lg:order-1 relative">
                   <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
                   <div className="glass-card p-10 rounded-[2.5rem] border border-outline-variant/30 shadow-2xl relative z-10">
                      <div className="space-y-8">
                         <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                               <Globe size={32} />
                            </div>
                            <div>
                               <h4 className="font-h3 text-xl text-primary">Global Sourcing</h4>
                               <p className="text-body-sm text-on-surface-variant">Access a worldwide pool of verified tech talent.</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
                               <Zap size={32} />
                            </div>
                            <div>
                               <h4 className="font-h3 text-xl text-primary">Instant Shortlisting</h4>
                               <p className="text-body-sm text-on-surface-variant">AI ranks candidates based on 50+ technical parameters.</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-tertiary/10 flex items-center justify-center text-tertiary">
                               <ShieldCheck size={32} />
                            </div>
                            <div>
                               <h4 className="font-h3 text-xl text-primary">Verified Backgrounds</h4>
                               <p className="text-body-sm text-on-surface-variant">Every profile is audited for experience and skills.</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
                <div className="order-1 lg:order-2 space-y-8">
                   <div>
                      <span className="inline-block px-3 py-1 bg-primary/10 text-primary font-label-sm rounded-full mb-4">RECRUITMENT REVOLUTION</span>
                      <h2 className="font-h2 text-primary leading-tight">Build your dream team<br/>with Hiring Intelligence.</h2>
                   </div>
                   <p className="text-body-lg text-on-surface-variant leading-relaxed">
                      CareerEdge isn't just for candidates. We provide enterprise-grade tools for teams to discover, evaluate, and hire the world's most qualified specialists without the noise.
                   </p>
                   <ul className="space-y-4">
                      {['Collaborative hiring pipelines', 'Advanced talent search filters', 'Direct interview scheduling', 'Predictive success modeling'].map(item => (
                        <li key={item} className="flex items-center gap-3 text-on-surface">
                           <CheckCircle size={18} className="text-green-500" />
                           <span className="font-label-md">{item}</span>
                        </li>
                      ))}
                   </ul>
                </div>
             </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-surface relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary/5 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="max-w-[1280px] mx-auto px-6 md:px-12 relative z-10">
            <h2 className="font-h2 text-primary text-center mb-16">Trusted by the best</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant shadow-sm relative hover:-translate-y-1 transition-transform">
                <div className="text-secondary mb-6 flex"><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /></div>
                <p className="font-body-md text-on-surface mb-8">"CareerEdge AI completely transformed my job search. The skill gap analysis showed me exactly what I needed to learn to get into Senior positions."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-surface-container-high border-2 border-surface"></div>
                  <div>
                    <p className="font-label-md text-primary">Sarah Jenkins</p>
                    <p className="text-xs text-on-surface-variant">Senior Engineer @ Stripe</p>
                  </div>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant shadow-sm relative hover:-translate-y-1 transition-transform">
                <div className="text-secondary mb-6 flex"><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /></div>
                <p className="font-body-md text-on-surface mb-8">"As a recruiter, the zero-bias matching engine saves me dozens of hours a week. It instantly surfaces candidates I would have otherwise missed."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-surface-container-high border-2 border-surface"></div>
                  <div>
                    <p className="font-label-md text-primary">Michael Chang</p>
                    <p className="text-xs text-on-surface-variant">Talent Lead @ Vercel</p>
                  </div>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant shadow-sm relative hover:-translate-y-1 transition-transform">
                <div className="text-secondary mb-6 flex"><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /><Star size={20} className="fill-current" /></div>
                <p className="font-body-md text-on-surface mb-8">"The automated resume optimization is unbelievable. It highlighted projects I forgot about that perfectly matched the role I wanted."</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-surface-container-high border-2 border-surface"></div>
                  <div>
                    <p className="font-label-md text-primary">Elena Rodriguez</p>
                    <p className="text-xs text-on-surface-variant">Product Manager @ Google</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-20 overflow-hidden border-t border-outline-variant/30">
          <div className="absolute inset-0 bg-primary dark:bg-surface-container-lowest"></div>
          {/* Decorative Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:64px_64px]"></div>
          
          <div className="max-w-[1280px] mx-auto px-6 relative z-10 text-center">
            <h2 className="font-h1 text-white mb-6">Ready to define your edge?</h2>
            <p className="text-body-lg text-white/80 max-w-2xl mx-auto mb-12 leading-relaxed">
              Join over 500,000 professionals and 10,000+ companies using CareerEdge AI to redefine the future of work.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-6 max-w-2xl mx-auto">
              <Link to="/signup" className="w-full sm:w-auto bg-white text-primary px-10 py-5 rounded-[1.5rem] font-label-lg shadow-2xl hover:scale-[1.02] active:scale-95 transition-all text-center">
                Find Your Dream Job
              </Link>
              <Link to="/signup?role=recruiter" className="w-full sm:w-auto bg-secondary text-white px-10 py-5 rounded-[1.5rem] font-label-lg shadow-2xl hover:scale-[1.02] active:scale-95 transition-all text-center">
                Hire Top 1% Talent
              </Link>
            </div>
            <p className="mt-8 text-sm text-white/50 font-label-md">No credit card required • Free 14-day premium trial for teams</p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container border-t border-outline-variant/50 w-full py-16">
        <div className="w-full px-6 md:px-12 max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="text-primary" size={24} />
              <span className="font-h3 text-xl font-bold text-primary tracking-tight">CareerEdge</span>
            </div>
            <p className="font-body-sm text-on-surface-variant max-w-xs leading-relaxed">
              Empowering next-generation professionals with algorithmic career routing and AI-verified intelligence.
            </p>
          </div>
          
          <div className="flex flex-col gap-4">
            <h4 className="font-label-md text-primary uppercase tracking-widest mb-2">Platform</h4>
            <Link to="/matches" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Opportunity Ecosystem</Link>
            <Link to="/resume" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Resume Optimizer AI</Link>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Skill Assessments</a>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Salary Insights</a>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="font-label-md text-primary uppercase tracking-widest mb-2">Company</h4>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">About Us</a>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Careers</a>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Enterprise Partners</a>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Contact Support</a>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="font-label-md text-primary uppercase tracking-widest mb-2">Legal</h4>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Privacy Policy</a>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Terms of Service</a>
            <a href="#" className="font-body-sm text-on-surface-variant hover:text-secondary transition-colors">Data Security</a>
          </div>
        </div>
        
        <div className="max-w-[1280px] mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-outline-variant/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body-sm text-on-surface-variant">© 2026 CareerEdge AI Technologies. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs font-label-md text-on-surface-variant uppercase">All Systems Operational</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

const SparklesIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18M3 12h18M18.36 5.64l-12.72 12.72M5.64 5.64l12.72 12.72" />
  </svg>
);
