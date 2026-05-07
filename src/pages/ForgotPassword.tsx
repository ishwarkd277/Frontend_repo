import React, { useState } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('Password reset email sent! Check your inbox.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex items-center justify-center relative overflow-hidden font-body-md antialiased p-6 md:p-12">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-secondary opacity-5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary opacity-5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-[450px] relative z-10 animate-fade-in-up">
        <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant shadow-xl rounded-3xl p-8 md:p-10">
          <Link to="/login" className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-8 font-label-md">
            <ArrowLeft size={18} /> Back to Login
          </Link>

          <h1 className="font-h2 text-h2 text-primary mb-2">Reset Password</h1>
          <p className="text-on-surface-variant font-body-sm mb-8">
            Enter your email address and we'll send you a link to reset your password.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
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

            <button type="submit" disabled={loading} className="w-full bg-primary text-on-primary py-3 rounded-xl font-label-md shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70">
              {loading ? 'Sending...' : <>Send Reset Link <Send size={18} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
