import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { sendEmailVerification } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Mail, RefreshCw, LogOut, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VerifyEmail() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Redirect if already verified
  useEffect(() => {
    if (user?.emailVerified) {
      const target = user.role === 'recruiter' ? '/recruiter' : '/dashboard';
      navigate(target, { replace: true });
    }
  }, [user, navigate]);

  // Countdown timer for resend button
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      // Reload user from Firebase to get latest verification status
      if (auth.currentUser) {
        await auth.currentUser.reload();
        await refreshUser();
        
        if (auth.currentUser.emailVerified) {
          toast.success('Email verified! Redirecting...');
          const target = user?.role === 'recruiter' ? '/recruiter' : '/dashboard';
          navigate(target, { replace: true });
        } else {
          toast.error('Email still not verified. Please check your inbox (and spam).');
        }
      }
    } catch (error: any) {
      console.error("Verification refresh error:", error);
      toast.error('Failed to update status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResendLoading(true);
    try {
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser);
        toast.success('Verification email sent successfully!');
        setCountdown(60);
      } else {
        toast.error('Session expired. Please log in again.');
        navigate('/login');
      }
    } catch (error: any) {
      console.error("Resend error:", error);
      if (error.code === 'auth/too-many-requests') {
        toast.error('Too many requests. Please try again in a few minutes.');
      } else {
        toast.error(error.message || 'Failed to resend email.');
      }
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex items-center justify-center relative overflow-hidden font-body-md antialiased p-4">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-secondary opacity-10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary opacity-10 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-[480px] relative z-10 animate-fade-in-up">
        <div className="bg-surface-container-lowest/80 backdrop-blur-2xl border border-outline-variant shadow-2xl rounded-[2rem] p-8 md:p-12 text-center">
          
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto text-primary animate-bounce-subtle relative z-10">
              <Mail size={44} />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-secondary rounded-full flex items-center justify-center text-white shadow-lg animate-pulse">
              <Send size={16} />
            </div>
          </div>

          <h1 className="font-h2 text-h2 text-primary mb-3">Verify your email</h1>
          <p className="text-on-surface-variant font-body-md mb-8 px-2">
            We've sent a verification link to <br/>
            <span className="text-on-surface font-semibold break-all">{user?.email}</span>
          </p>

          <div className="space-y-4">
            <button 
              onClick={handleRefresh}
              disabled={loading}
              className="w-full bg-primary text-on-primary py-4 rounded-2xl font-label-lg shadow-lg hover:shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-70"
            >
              <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Confirming...' : 'I have verified my email'}
            </button>

            <button 
              onClick={handleResend}
              disabled={resendLoading || countdown > 0}
              className="w-full bg-surface-container-high border border-outline-variant py-4 rounded-2xl font-label-lg hover:bg-surface-container-highest hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
            >
              {resendLoading ? (
                <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></span>
              ) : countdown > 0 ? (
                `Resend in ${countdown}s`
              ) : (
                'Resend verification email'
              )}
            </button>
          </div>

          <div className="mt-10 pt-8 border-t border-outline-variant/50 flex flex-col sm:flex-row items-center justify-center gap-8">
            <button 
              onClick={() => logout()}
              className="text-on-surface-variant hover:text-primary font-label-md flex items-center gap-2 transition-colors group"
            >
              <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" /> Sign out
            </button>
            <Link to="/" className="text-on-surface-variant hover:text-primary font-label-md flex items-center gap-2 transition-colors group">
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
            </Link>
          </div>

          <p className="mt-8 text-xs text-on-surface-variant/60 font-body-sm italic">
            Tip: Check your spam or promotions folder if you don't see the email.
          </p>
        </div>
      </div>
    </div>
  );
}