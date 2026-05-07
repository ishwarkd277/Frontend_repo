import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Lock, User, Briefcase, UserCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth, UserRole } from '../contexts/AuthContext';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

export default function Signup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<UserRole>('candidate');
  const [showPassword, setShowPassword] = useState(false);
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update profile with name
      await updateProfile(user, { displayName: fullName });

      // Save user info to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        name: fullName,
        email: email,
        role: role,
        photoURL: '',
        createdAt: new Date().toISOString()
      });

      // Send verification email
      await sendEmailVerification(user);
      
      console.log("User created:", userCredential.user);
      console.log("Verification email sent");
      
      toast.success('Verification email sent. Please check your inbox.');
      navigate('/verify-email');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex items-center justify-center relative overflow-hidden font-body-md antialiased p-6 md:p-12">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-secondary opacity-5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary opacity-5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-[1200px] flex flex-col md:flex-row items-center justify-center gap-12 lg:gap-24 relative z-10 animate-fade-in-up">
        
        {/* Left Side: Branding & Illustration */}
        <div className="w-full md:w-1/2 flex flex-col text-center md:text-left hidden md:flex">
          <Link to="/" className="font-h2 text-h2 text-primary font-bold hover:opacity-80 transition-opacity inline-block mb-6">CareerEdge</Link>
          <h1 className="font-h1 text-h1 text-primary mb-4 leading-tight">Start your journey.<br/>Build your legacy.</h1>
          <p className="text-on-surface-variant font-body-lg max-w-[512px] mb-8">
            Create an account to join the next-generation AI hiring ecosystem. Whether you're looking for your next role or looking to hire top talent, we've got you covered.
          </p>
          <div className="relative w-full max-w-[480px] aspect-video rounded-2xl overflow-hidden border border-outline-variant/50 shadow-lg mt-4 group">
             <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1C7GPelsgWKtXapSXMZwLUbYwzO0QuE5H8VUDuP3RDmxsv-qSTM5Wx_C9cd9GWsYO8v4TAmCxUq0DN4aucSiGwcR532kXFTzVrz-5hsL89FTYM6SSgfQPPEzSxr1wkTdcHNaAC-Puu1hUh7Qihd3P_bwuh14YzERWpVCrv0osWsLjhnzJow15IITlH58BLBhQWDBB7WJWbANGboWOX-YI_ECZ33k4tEB3bE0jmJAcP8FiUgeqn6jHteXQv4q2lMuGsvERVdXjbIWS" alt="Team collaboration" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
             <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-6">
                <p className="text-white font-label-md">Over 10,000 companies hiring</p>
             </div>
          </div>
        </div>

        {/* Right Side: Signup Form */}
        <div className="w-full md:w-1/2 max-w-[512px] mx-auto">
          <div className="md:hidden text-center mb-8">
            <Link to="/" className="font-h2 text-h2 text-primary font-bold hover:opacity-80 transition-opacity inline-block mb-4">CareerEdge</Link>
            <h1 className="font-h3 text-h3 text-primary mb-2">Create your account</h1>
            <p className="text-on-surface-variant font-body-sm">Join the next-generation AI hiring ecosystem</p>
          </div>

          <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant shadow-xl rounded-2xl p-6 md:p-8 hover:shadow-2xl transition-shadow duration-300">
            <h2 className="font-h3 text-h3 text-primary mb-6 hidden md:block">Create Account</h2>
            <form onSubmit={handleSignup} className="space-y-5">
              
              {/* Role Selection */}
              <div className="mb-2">
                <label className="block font-label-md text-on-surface mb-2">I want to...</label>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button" 
                    onClick={() => setRole('candidate')}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all hover:-translate-y-0.5 ${role === 'candidate' ? 'border-secondary bg-secondary/5 text-secondary shadow-sm' : 'border-outline-variant text-on-surface-variant hover:bg-surface-container-low'}`}
                  >
                    <UserCircle size={20} className="mb-1" />
                    <span className="font-label-md text-xs sm:text-sm">Find a Job</span>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setRole('recruiter')}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all hover:-translate-y-0.5 ${role === 'recruiter' ? 'border-secondary bg-secondary/5 text-secondary shadow-sm' : 'border-outline-variant text-on-surface-variant hover:bg-surface-container-low'}`}
                  >
                    <Briefcase size={20} className="mb-1" />
                    <span className="font-label-md text-xs sm:text-sm">Hire Talent</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-md text-on-surface mb-1.5">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-secondary transition-colors" size={18} />
                    <input 
                      required 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe" 
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-secondary focus:border-secondary focus:outline-none transition-all text-body-md" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-label-md text-on-surface mb-1.5">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-secondary transition-colors" size={18} />
                    <input 
                      required 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com" 
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-secondary focus:border-secondary focus:outline-none transition-all text-body-md" 
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-md text-on-surface mb-1.5">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-secondary transition-colors" size={18} />
                    <input 
                      required 
                      type={showPassword ? "text" : "password"} 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••" 
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-2.5 pl-10 pr-10 focus:ring-2 focus:ring-secondary focus:border-secondary focus:outline-none transition-all text-body-md" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-label-md text-on-surface mb-1.5 flex justify-between">
                    Confirm Password
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-outline hover:text-on-surface transition-colors focus:outline-none">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-secondary transition-colors" size={18} />
                    <input 
                      required 
                      type={showPassword ? "text" : "password"} 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••" 
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-2.5 pl-10 pr-10 focus:ring-2 focus:ring-secondary focus:border-secondary focus:outline-none transition-all text-body-md" 
                    />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-primary text-on-primary py-3 rounded-xl font-label-md shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all flex items-center justify-center mt-6 disabled:opacity-70">
                {loading ? (
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Creating Account...
                  </div>
                ) : (
                  <>Get Started <ArrowRight className="ml-2" size={18} /></>
                )}
              </button>
            </form>
          </div>

          <p className="text-center mt-6 text-body-sm text-on-surface-variant">
            Already have an account? <Link to="/login" className="text-secondary font-label-md hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
