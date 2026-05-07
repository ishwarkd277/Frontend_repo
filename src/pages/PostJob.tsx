import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { Briefcase, MapPin, DollarSign, Send, Save, Clock, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

export default function PostJob() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [jobData, setJobData] = useState({
    title: '',
    company: '',
    experience: '',
    skillsRequired: '',
    description: '',
    salary: '',
    workType: 'Remote',
    location: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...jobData,
          recruiterId: user.uid,
          skillsRequired: jobData.skillsRequired.split(',').map(s => s.trim())
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Job published successfully!");
        setJobData({
          title: '',
          company: '',
          experience: '',
          skillsRequired: '',
          description: '',
          salary: '',
          workType: 'Remote',
          location: ''
        });
      }
    } catch (error) {
      toast.error("Failed to publish job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto px-6 md:px-10 py-10 w-full font-body-md antialiased">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface-container-lowest border border-outline-variant p-10 rounded-[3rem] shadow-sm"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Job Title</label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
                    <input 
                      required
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                      placeholder="e.g. Senior Frontend Developer"
                      value={jobData.title}
                      onChange={e => setJobData({...jobData, title: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Company Name</label>
                  <input 
                    required
                    className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                    placeholder="e.g. CareerEdge AI"
                    value={jobData.company}
                    onChange={e => setJobData({...jobData, company: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Work Type</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
                    <select 
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary cursor-pointer appearance-none"
                      value={jobData.workType}
                      onChange={e => setJobData({...jobData, workType: e.target.value})}
                    >
                      <option>Remote</option>
                      <option>On-site</option>
                      <option>Hybrid</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
                    <input 
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                      placeholder="e.g. San Francisco or Global"
                      value={jobData.location}
                      onChange={e => setJobData({...jobData, location: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Salary Range</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" size={18} />
                    <input 
                      className="w-full pl-12 pr-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                      placeholder="e.g. $120k - $150k"
                      value={jobData.salary}
                      onChange={e => setJobData({...jobData, salary: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Experience Level</label>
                  <input 
                    className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                    placeholder="e.g. 5+ Years, Senior"
                    value={jobData.experience}
                    onChange={e => setJobData({...jobData, experience: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Skills Required (Comma separated)</label>
                <input 
                  required
                  className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all"
                  placeholder="React, Node.js, TypeScript, AI"
                  value={jobData.skillsRequired}
                  onChange={e => setJobData({...jobData, skillsRequired: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-3 uppercase tracking-widest">Job Description</label>
                <textarea 
                  required
                  rows={6}
                  className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl outline-none focus:border-primary resize-none focus:ring-4 focus:ring-primary/5 transition-all"
                  placeholder="Tell us about the role and responsibilities..."
                  value={jobData.description}
                  onChange={e => setJobData({...jobData, description: e.target.value})}
                />
              </div>

              <div className="flex gap-4 pt-6">
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-primary text-on-primary py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20"
                >
                  {loading ? "Publishing..." : "Publish Job"} <Send size={18} />
                </button>
                <button 
                  type="button"
                  className="px-8 border border-outline-variant py-4 rounded-2xl font-bold hover:bg-surface-container transition-all flex items-center gap-2"
                >
                  Save Draft <Save size={18} />
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <div className="bg-primary text-on-primary p-10 rounded-[3rem] relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-secondary opacity-20 blur-3xl -mr-10 -mt-10"></div>
              <h3 className="text-2xl font-bold mb-4 flex items-center gap-2 z-10 relative">
                <Sparkles size={24} className="text-secondary" /> AI Matching
              </h3>
              <p className="text-on-primary/80 leading-relaxed mb-6 z-10 relative">
                Our AI will automatically scan your job requirements and match them against thousands of high-quality candidate resumes in real-time.
              </p>
              <div className="p-4 bg-white/10 rounded-2xl border border-white/10 z-10 relative">
                 <p className="text-xs font-bold uppercase opacity-60 mb-1">Estimated Matches</p>
                 <p className="text-3xl font-bold">450+</p>
              </div>
           </div>

           <div className="bg-surface-container-lowest border border-outline-variant p-8 rounded-[2.5rem] shadow-sm">
              <h4 className="font-bold text-primary mb-4 flex items-center gap-2 uppercase tracking-widest text-xs">Best Practices</h4>
              <ul className="space-y-4 text-sm text-on-surface-variant">
                 <li className="flex gap-3">
                    <div className="w-5 h-5 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center shrink-0">✓</div>
                    Use specific technology names for better AI matching.
                 </li>
                 <li className="flex gap-3">
                    <div className="w-5 h-5 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center shrink-0">✓</div>
                    Mention salary range to increase applicant quality.
                 </li>
                 <li className="flex gap-3">
                    <div className="w-5 h-5 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center shrink-0">✓</div>
                    Keep descriptions concise and bulleted.
                 </li>
              </ul>
           </div>
        </div>
      </div>
    </div>
  );
}
