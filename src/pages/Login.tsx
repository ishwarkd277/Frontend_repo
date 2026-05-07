import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Mail, Lock, Eye, EyeOff, Building, User as UserIcon, X } from 'lucide-react';
import { useAuth, UserRole } from '../contexts/AuthContext';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Google Auth role selection state
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [tempUser, setTempUser] = useState<any>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      if (!user.emailVerified) {
        toast.error('Please verify your email before logging in.');
        navigate('/verify-email');
        return;
      }

      // Fetch role to redirect
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const from = (location.state as any)?.from?.pathname || (userData.role === 'recruiter' ? '/recruiter' : '/dashboard');
        navigate(from, { replace: true });
        toast.success('Welcome back!');
      } else {
        // This shouldn't happen if they signed up correctly, but handle it
        setShowRoleModal(true);
        setTempUser(user);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const from = (location.state as any)?.from?.pathname || (userData.role === 'recruiter' ? '/recruiter' : '/dashboard');
        navigate(from, { replace: true });
        toast.success('Welcome back!');
      } else {
        setTempUser(user);
        setShowRoleModal(true);
      }
    } catch (error: any) {
      toast.error(error.message || 'Google sign in failed');
    }
  };

  const selectRole = async (role: UserRole) => {
    if (!tempUser) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', tempUser.uid), {
        name: tempUser.displayName || '',
        email: tempUser.email || '',
        role: role,
        photoURL: tempUser.photoURL || '',
        createdAt: new Date().toISOString()
      });
      setShowRoleModal(false);
      const target = role === 'recruiter' ? '/recruiter' : '/dashboard';
      navigate(target, { replace: true });
      toast.success('Account setup complete!');
    } catch (error: any) {
      toast.error('Failed to save role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex items-center justify-center relative overflow-hidden font-body-md antialiased p-6 md:p-12">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-secondary opacity-5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary opacity-5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-[1200px] flex flex-col md:flex-row items-center justify-center gap-12 lg:gap-24 relative z-10 animate-fade-in-up">
        
        {/* Left Side: Branding & Illustration */}
        <div className="w-full md:w-1/2 flex flex-col text-center md:text-left hidden md:flex">
          <Link to="/" className="font-h2 text-h2 text-primary font-bold hover:opacity-80 transition-opacity inline-block mb-6">CareerEdge</Link>
          <h1 className="font-h1 text-h1 text-primary mb-4 leading-tight">Accelerate your<br/>professional evolution.</h1>
          <p className="text-on-surface-variant font-body-lg max-w-[512px] mb-8">
            Sign in to access your AI-powered career dashboard. Get personalized job matches, skill insights, and resume optimization.
          </p>
          <div className="relative w-full max-w-[480px] aspect-video rounded-2xl overflow-hidden border border-outline-variant/50 shadow-lg mt-4 group">
             <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDt7MB-2-U2mnKFScrZMSGE4QEKLK0emjmmejjm1-EyBTrF1fm-CGEEBB18AdM-10NOFQjdR_t1ZdUVNCHeU5M3SD_l7qr8DfJ2cMCCCuoNSNfJD4gifhFreWcSofXq3XTgwlD51PKJ9_zw81S2jeF13xX0z73nnk5SEsjH8QFsYQJz1GYH18uQq8goestw2-ZefQVyfIpzUulCwXwVov9bMX1x7A0XLHljnK5umoKDGRoYLDrRxgkRow_PyAloFu3jx3pc8hAvlW3Q" alt="Dashboard preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
             <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-6">
                <p className="text-white font-label-md">Join 500k+ professionals</p>
             </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-1/2 max-w-[448px] mx-auto">
          <div className="md:hidden text-center mb-8">
            <Link to="/" className="font-h2 text-h2 text-primary font-bold hover:opacity-80 transition-opacity inline-block mb-4">CareerEdge</Link>
            <h1 className="font-h3 text-h3 text-primary mb-2">Welcome back</h1>
            <p className="text-on-surface-variant font-body-sm">Sign in to access your dashboard</p>
          </div>

          <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant shadow-xl rounded-2xl p-8 hover:shadow-2xl transition-shadow duration-300">
            <h2 className="font-h3 text-h3 text-primary mb-8 hidden md:block">Sign In</h2>
            
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block font-label-md text-on-surface mb-2">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-secondary transition-colors" size={18} />
                  <input 
                    required 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com" 
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 pl-11 pr-4 focus:ring-2 focus:ring-secondary focus:border-secondary focus:outline-none transition-all text-body-md" 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block font-label-md text-on-surface">Password</label>
                  <Link to="/forgot-password" size={14} className="text-secondary text-xs font-label-md hover:underline">Forgot password?</Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-secondary transition-colors" size={18} />
                  <input 
                    required 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 pl-11 pr-11 focus:ring-2 focus:ring-secondary focus:border-secondary focus:outline-none transition-all text-body-md" 
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors focus:outline-none focus:text-secondary">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-primary text-on-primary py-3 rounded-xl font-label-md shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all flex items-center justify-center mt-2 disabled:opacity-70">
                {loading ? (
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Authenticating...
                  </div>
                ) : (
                  <>Sign In <ArrowRight className="ml-2" size={18} /></>
                )}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-center gap-4 text-on-surface-variant text-sm before:h-px before:flex-1 before:bg-outline-variant after:h-px after:flex-1 after:bg-outline-variant">
              or continue with
            </div>

            <button 
              onClick={handleGoogleSignIn}
              className="w-full mt-6 bg-surface-container-lowest border border-outline-variant py-3 rounded-xl flex items-center justify-center gap-3 font-label-md hover:bg-surface-container-low hover:-translate-y-0.5 transition-all active:scale-95 shadow-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google
            </button>
          </div>

          <p className="text-center mt-8 text-body-sm text-on-surface-variant">
            Don't have an account? <Link to="/signup" className="text-secondary font-label-md hover:underline">Create Account</Link>
          </p>
        </div>
      </div>

      {/* Role Selection Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-surface/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest border border-outline-variant shadow-2xl rounded-3xl p-8 max-w-[400px] w-full relative animate-scale-in">
            <h3 className="font-h3 text-h3 text-primary mb-2">Complete your profile</h3>
            <p className="text-on-surface-variant mb-8">Please select your role to continue.</p>
            
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => selectRole('candidate')}
                className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-outline-variant hover:border-secondary hover:bg-secondary/5 transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                  <UserIcon size={24} />
                </div>
                <span className="font-label-md">Candidate</span>
              </button>
              <button 
                onClick={() => selectRole('recruiter')}
                className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-outline-variant hover:border-secondary hover:bg-secondary/5 transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                  <Building size={24} />
                </div>
                <span className="font-label-md">Recruiter</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
