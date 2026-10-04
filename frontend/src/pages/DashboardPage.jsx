import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { interviewApi } from '../services/api';
import { 
  PlayCircle, 
  FileText, 
  Briefcase, 
  TrendingUp, 
  Award, 
  Zap, 
  Clock, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertTriangle,
  ChevronRight,
  BrainCircuit,
  MessageSquare,
  Sparkles,
  Loader2
} from 'lucide-react';

export const DashboardPage = ({ onNavigate, onSelectInterview }) => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await interviewApi.getDashboard();
      setData(res.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError('Failed to load performance metrics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Gathering performance metrics...</p>
      </div>
    );
  }

  const metrics = data?.metrics || {
    interviewCount: 0,
    averageScore: 0,
    bestScore: 0,
    technicalScore: 0,
    communicationScore: 0,
    problemSolvingScore: 0
  };

  const trend = data?.performanceTrend || [];
  const recent = data?.recentInterviews || [];
  const strongest = data?.strongestTopics || ['Programming', 'REST APIs'];
  const weakest = data?.weakestTopics || ['System Design', 'Concurrency'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Quick Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
              Candidate Workspace
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Candidate'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track your interview trajectory, assess knowledge gaps, and launch adaptive simulations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('resume')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold glass-card border border-slate-700 hover:border-slate-500 text-slate-200 transition-all"
          >
            <FileText className="w-4 h-4 text-accent-cyan" />
            Resume
          </button>
          <button
            onClick={() => onNavigate('jobs')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold glass-card border border-slate-700 hover:border-slate-500 text-slate-200 transition-all"
          >
            <Briefcase className="w-4 h-4 text-accent-emerald" />
            Target Job
          </button>
          <button
            onClick={() => onNavigate('setup')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-lg shadow-brand-600/30 hover:scale-105 transition-all"
          >
            <PlayCircle className="w-4 h-4" />
            Start Simulation
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Overall Score', value: `${metrics.averageScore}%`, icon: Award, color: 'text-brand-400', sub: 'Average across all' },
          { label: 'Best Score', value: `${metrics.bestScore}%`, icon: TrendingUp, color: 'text-accent-emerald', sub: 'Peak performance' },
          { label: 'Technical Depth', value: `${metrics.technicalScore}%`, icon: BrainCircuit, color: 'text-accent-cyan', sub: 'Core engineering' },
          { label: 'Communication', value: `${metrics.communicationScore}%`, icon: MessageSquare, color: 'text-accent-violet', sub: 'Clarity & structure' },
          { label: 'Problem Solving', value: `${metrics.problemSolvingScore}%`, icon: Zap, color: 'text-accent-amber', sub: 'Edge cases & logic' },
          { label: 'Interviews Taken', value: metrics.interviewCount, icon: Clock, color: 'text-blue-300', sub: 'Total completed' },
        ].map((item, idx) => (
          <div key={idx} className="glass-card p-5 rounded-2xl border border-slate-800/80 glass-card-hover flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{item.label}</span>
              <item.icon className={`w-4 h-4 ${item.color}`} />
            </div>
            <div>
              <div className="text-2xl font-bold text-white tracking-tight">{item.value}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{item.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Visual Performance Trend Chart & Topic Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart (2 cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-accent-emerald" />
                Score Progression Over Time
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Visual improvement across completed interviews</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {trend.length} Recorded Session{trend.length !== 1 ? 's' : ''}
            </span>
          </div>

          {trend.length === 0 ? (
            <div className="h-48 rounded-xl border border-dashed border-slate-800 flex flex-col items-center justify-center text-center p-6 text-slate-500 text-xs">
              <BrainCircuit className="w-8 h-8 text-slate-600 mb-2" />
              <span>No interview sessions completed yet.</span>
              <span className="text-slate-400 mt-1">Complete your first simulation to generate your score trend.</span>
              <button
                onClick={() => onNavigate('setup')}
                className="mt-3 text-brand-400 font-semibold hover:underline"
              >
                Start your first interview →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dynamic SVG / HTML Visual Bar Graph */}
              <div className="h-44 w-full flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-800">
                {trend.map((point, idx) => {
                  const heightPct = Math.max(12, Math.min(100, point.score));
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono font-bold text-accent-cyan bg-dark-900 border border-slate-700 px-1.5 py-0.5 rounded shadow">
                        {point.score}%
                      </div>
                      <div 
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[48px] rounded-t-lg transition-all duration-500 relative group-hover:brightness-125 ${
                          point.score >= 80 
                            ? 'bg-gradient-to-t from-emerald-600 to-accent-emerald' 
                            : point.score >= 65 
                            ? 'bg-gradient-to-t from-brand-600 to-accent-cyan' 
                            : 'bg-gradient-to-t from-amber-600 to-amber-400'
                        }`}
                      >
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 rounded-t-lg transition-opacity" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* X Axis Labels */}
              <div className="flex items-center justify-between gap-3 px-2 text-[10px] text-slate-400 font-mono">
                {trend.map((point, idx) => (
                  <div key={idx} className="flex-1 text-center truncate">
                    {point.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Strengths & Weaknesses Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-brand-400" />
              Skill Diagnostic Matrix
            </h3>
            <p className="text-xs text-slate-400">Identified based on multi-factor evaluation</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Strongest Competencies
                </span>
                <span>80%+</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {strongest.map((t, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-amber-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Recommended Focus Areas
                </span>
                <span>Requires Study</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {weakest.map((t, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-dark-900/80 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Adaptive mode automatically focuses on your weaker areas.</span>
          </div>
        </div>
      </div>

      {/* Recent Interviews List */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Recent Interview Sessions</h3>
            <p className="text-xs text-slate-400">Access performance reports and question evaluations</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No previous sessions recorded yet. Launch a new interview to begin.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {recent.map((it) => (
              <div
                key={it._id}
                onClick={() => {
                  if (it.status === 'REPORT_GENERATED' || it.status === 'COMPLETED') {
                    onSelectInterview(it._id);
                    onNavigate('results');
                  } else {
                    onSelectInterview(it._id);
                    onNavigate('interview');
                  }
                }}
                className="py-3.5 flex items-center justify-between hover:bg-slate-800/30 px-3 rounded-xl cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                    it.score >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    it.score >= 60 ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' :
                    'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {it.score ? `${Math.round(it.score)}%` : '—'}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-slate-200 group-hover:text-brand-400 transition-colors">
                      {it.role}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="capitalize">{it.type}</span>
                      <span>•</span>
                      <span className="capitalize">{it.difficulty} difficulty</span>
                      <span>•</span>
                      <span>{new Date(it.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                    it.status === 'REPORT_GENERATED' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : it.status === 'WAITING_FOR_ANSWER' || it.status === 'IN_PROGRESS'
                      ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                      : 'bg-slate-700/30 text-slate-400'
                  }`}>
                    {it.status.replace(/_/g, ' ')}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
