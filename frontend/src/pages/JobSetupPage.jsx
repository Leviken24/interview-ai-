import React, { useState, useEffect } from 'react';
import { jobApi } from '../services/api';
import { 
  Briefcase, 
  Sparkles, 
  Target, 
  Layers, 
  CheckCircle2, 
  Check, 
  Plus, 
  ArrowRight, 
  AlertCircle, 
  Loader2,
  Bookmark
} from 'lucide-react';

export const JobSetupPage = ({ onNavigate }) => {
  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [domain, setDomain] = useState('');
  const [description, setDescription] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await jobApi.getJobs();
      setJobs(res.data.jobs);
      if (res.data.jobs?.length > 0) {
        setSelectedJob(res.data.jobs[0]);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please provide a job description.');
      return;
    }

    setAnalyzing(true);
    setError('');
    setSuccess('');

    try {
      const res = await jobApi.analyzeJob({
        title: title || 'Software Engineer',
        company,
        domain,
        description
      });
      setSelectedJob(res.data.job);
      setJobs([res.data.job, ...jobs]);
      setSuccess('Job description analyzed and skill matrix generated!');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze job description.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/20">
            Target Role Alignment
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-2">
            Job Description & Skill Matrix
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Prioritizes interview questions according to the exact technical competencies and requirements in the job posting.
          </p>
        </div>

        <button
          onClick={() => onNavigate('setup')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-lg shadow-brand-600/30 transition-all self-start md:self-auto"
        >
          <span>Use in Interview</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form: Add Job Description (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-accent-emerald" />
              Analyze New Job Description
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Target Job Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Backend Engineer"
                className="w-full bg-dark-900 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Company (Optional)</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Stripe, Netflix"
                  className="w-full bg-dark-900 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Domain</label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g. FinTech, Cloud"
                  className="w-full bg-dark-900 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Job Description Text</label>
              <textarea
                rows={9}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste the full job description here (responsibilities, required qualifications, preferred tech stack)..."
                className="w-full bg-dark-900 border border-slate-700/80 rounded-xl p-3.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={analyzing}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/30 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Extract Skill Matrix</span>
            </button>
          </form>

          {/* Saved Job Descriptions List */}
          {jobs.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5 text-accent-cyan" />
                Saved Targets ({jobs.length})
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {jobs.map((j) => (
                  <div
                    key={j._id}
                    onClick={() => setSelectedJob(j)}
                    className={`p-3 rounded-xl cursor-pointer text-xs transition-all ${
                      selectedJob?._id === j._id 
                        ? 'bg-brand-500/15 border border-brand-500/40 text-white' 
                        : 'glass-card border border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold text-slate-100">{j.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {j.company || 'Company not specified'} {j.domain && `• ${j.domain}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Area: Analyzed Skill Matrix & Topics (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {selectedJob ? (
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">{selectedJob.title}</h2>
                  <span className="text-xs text-slate-400 font-mono">
                    {selectedJob.parsedData?.experienceRequirements || 'Experience standard'}
                  </span>
                </div>
                <div className="text-xs text-brand-400 mt-1">
                  Domain: {selectedJob.domain || selectedJob.parsedData?.domain || 'General Software Engineering'}
                </div>
              </div>

              {/* Skill Matrix: Required vs Preferred */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Required Skills */}
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-400">
                    <span className="flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      Required Skills
                    </span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-blue-500/10">Must-Have</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.parsedData?.requiredSkills?.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Preferred Skills */}
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      Preferred / Bonus Skills
                    </span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/10">Plus</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.parsedData?.preferredSkills?.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interview Priority Topics */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
                  Prioritized Interview Topics
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.parsedData?.interviewTopics?.map((t, idx) => (
                    <span key={idx} className="px-3 py-1 rounded-xl text-xs font-semibold bg-dark-900 text-slate-200 border border-slate-700">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Responsibilities */}
              {selectedJob.parsedData?.responsibilities?.length > 0 && (
                <div className="space-y-2 border-t border-slate-800 pt-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Core Responsibilities Analyzed
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {selectedJob.parsedData.responsibilities.map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-accent-cyan shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel p-12 text-center rounded-2xl border border-slate-800 text-slate-500 text-xs">
              Select or analyze a job description to preview its skill matrix and prioritized interview topics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
