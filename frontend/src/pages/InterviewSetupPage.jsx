import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { resumeApi, jobApi, interviewApi } from '../services/api';
import { 
  PlayCircle, 
  Settings2, 
  BrainCircuit, 
  Clock, 
  Gauge, 
  Briefcase, 
  FileText, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Sparkles
} from 'lucide-react';

const TECH_TOPICS = [
  'Programming',
  'Data Structures & Algorithms',
  'OOP',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Cloud Architecture',
  'Cybersecurity',
  'Backend Engineering',
  'System Design'
];

const BEHAVIORAL_TOPICS = [
  'Leadership',
  'Teamwork & Collaboration',
  'Conflict Resolution',
  'Failure & Postmortems',
  'Decision Making Under Ambiguity',
  'Stakeholder Communication',
  'Systematic Problem Solving'
];

export const InterviewSetupPage = ({ onNavigate, onStartInterview }) => {
  const { user } = useAuth();
  const [role, setRole] = useState(user?.targetRole || 'Software Engineer');
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || 'Mid-Level');
  const [type, setType] = useState('technical');
  const [difficulty, setDifficulty] = useState('adaptive'); // Recommended default
  const [duration, setDuration] = useState(30);
  const [selectedTopics, setSelectedTopics] = useState(['System Design', 'Backend Engineering', 'Programming']);
  
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadContextData();
  }, []);

  const loadContextData = async () => {
    try {
      setLoading(true);
      const [resRes, jobRes] = await Promise.allSettled([
        resumeApi.getResume(),
        jobApi.getJobs()
      ]);

      if (resRes.status === 'fulfilled' && resRes.value.data.resume) {
        setResumes([resRes.value.data.resume]);
        setSelectedResumeId(resRes.value.data.resume._id);
      }

      if (jobRes.status === 'fulfilled' && jobRes.value.data.jobs) {
        setJobs(jobRes.value.data.jobs);
        if (jobRes.value.data.jobs.length > 0) {
          setSelectedJobId(jobRes.value.data.jobs[0]._id);
          if (jobRes.value.data.jobs[0].title) {
            setRole(jobRes.value.data.jobs[0].title);
          }
        }
      }
    } catch (err) {
      console.error('Error loading setup context:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTopic = (topic) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const handleLaunch = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await interviewApi.createInterview({
        role,
        experienceLevel,
        type,
        difficulty,
        duration,
        resumeId: selectedResumeId || undefined,
        jobId: selectedJobId || undefined,
        selectedTopics
      });

      const interview = res.data.interview;
      onStartInterview(interview._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize interview simulation.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800">
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
          Simulation Studio
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-2">
          Configure Your AI Interview
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Customize the domain focus, duration, and difficulty calibration. Our planner agent will structure an adaptive strategy.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLaunch} className="space-y-8">
        {/* Step 1: Role & Experience */}
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Briefcase className="w-4 h-4 text-brand-400" />
            <h3>1. Target Role & Experience Level</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Role</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Backend Engineer"
                className="w-full bg-dark-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Experience Level</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full bg-dark-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              >
                <option value="Entry-Level / Junior">Entry-Level / Junior (0-2 years)</option>
                <option value="Mid-Level">Mid-Level (2-5 years)</option>
                <option value="Senior">Senior (5-8 years)</option>
                <option value="Staff / Principal / Lead">Staff / Principal / Lead (8+ years)</option>
              </select>
            </div>
          </div>

          {/* Resume & Job Linking */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center justify-between">
                <span>Linked Resume</span>
                {resumes.length === 0 && (
                  <button type="button" onClick={() => onNavigate('resume')} className="text-brand-400 hover:underline">
                    Upload resume
                  </button>
                )}
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full bg-dark-900 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
              >
                {resumes.length === 0 ? (
                  <option value="">No resume uploaded (Will use general questions)</option>
                ) : (
                  resumes.map(r => (
                    <option key={r._id} value={r._id}>
                      {r.fileName} ({r.parsedData?.skills?.length || 0} skills detected)
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center justify-between">
                <span>Linked Job Description</span>
                {jobs.length === 0 && (
                  <button type="button" onClick={() => onNavigate('jobs')} className="text-emerald-400 hover:underline">
                    Add job description
                  </button>
                )}
              </label>
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full bg-dark-900 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
              >
                <option value="">None (Use role benchmarks)</option>
                {jobs.map(j => (
                  <option key={j._id} value={j._id}>
                    {j.title} {j.company ? `at ${j.company}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Mode, Difficulty, Duration */}
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Settings2 className="w-4 h-4 text-accent-cyan" />
            <h3>2. Interview Mode & Difficulty Calibration</h3>
          </div>

          {/* Mode Selection */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">Interview Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'technical', label: 'Technical', desc: 'Code, DSA, System Design' },
                { id: 'behavioral', label: 'Behavioral', desc: 'STAR, Leadership, Conflict' },
                { id: 'hr', label: 'HR & Culture', desc: 'Fit, Background, Aspirations' },
                { id: 'mixed', label: 'Mixed Loop', desc: 'Full-spectrum simulation' },
              ].map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setType(m.id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    type === m.id 
                      ? 'bg-brand-500/15 border-brand-500 text-white shadow-md shadow-brand-500/20' 
                      : 'glass-card border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm text-slate-100">{m.label}</div>
                  <div className="text-[11px] text-slate-400 mt-1">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-300">Difficulty Behavior</label>
              <span className="text-[11px] font-semibold text-accent-cyan bg-accent-cyan/10 px-2 py-0.5 rounded border border-accent-cyan/20">
                Adaptive Recommended
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'adaptive', label: 'Adaptive (Auto)', desc: 'Increases/decreases on performance' },
                { id: 'easy', label: 'Easy / Foundational', desc: 'Level 1-2 core principles' },
                { id: 'medium', label: 'Intermediate', desc: 'Level 3 industry standard' },
                { id: 'hard', label: 'Hard / Expert', desc: 'Level 4-5 high scale & edge cases' },
              ].map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    difficulty === d.id 
                      ? 'bg-accent-cyan/15 border-accent-cyan text-white shadow-md shadow-accent-cyan/20' 
                      : 'glass-card border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-xs text-slate-100">{d.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Duration Selection */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">Target Duration</label>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {[10, 20, 30, 45, 60].map(mins => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDuration(mins)}
                  className={`py-2.5 rounded-xl border font-mono text-xs font-bold transition-all ${
                    duration === mins 
                      ? 'bg-brand-600 border-brand-500 text-white shadow-md shadow-brand-600/30' 
                      : 'glass-card border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step 3: Specific Topic Focus */}
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Layers className="w-4 h-4 text-accent-violet" />
              <h3>3. Priority Topic Focus</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {selectedTopics.length} selected
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {(type === 'behavioral' ? BEHAVIORAL_TOPICS : TECH_TOPICS).map((t, idx) => {
              const active = selectedTopics.includes(t);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleTopic(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    active 
                      ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40 shadow-sm' 
                      : 'bg-dark-900 text-slate-400 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        {/* Launch Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-6 rounded-2xl border border-brand-500/30">
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-accent-cyan" />
              Strategic Planning Ready
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              The AI Interview Planner will synthesize sections, questions, and adaptive checkpoints.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-cyan hover:from-brand-500 hover:to-accent-cyan shadow-xl shadow-brand-600/30 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Formulating Interview Plan...</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-5 h-5" />
                <span>Launch Adaptive Interview</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
