import React, { useState, useEffect } from 'react';
import { interviewApi } from '../services/api';
import { 
  History, 
  PlayCircle, 
  Award, 
  Calendar, 
  ChevronRight, 
  Loader2, 
  Briefcase, 
  Search,
  Filter
} from 'lucide-react';

export const HistoryPage = ({ onNavigate, onSelectInterview }) => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await interviewApi.getHistory();
      setInterviews(res.data.interviews);
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = interviews.filter(it => {
    const matchesSearch = it.role.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || it.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
            Session Archive
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-2">
            Interview History
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review your past interviews, score progressions, and detailed feedback.
          </p>
        </div>

        <button
          onClick={() => onNavigate('setup')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-lg shadow-brand-600/30 transition-all self-start md:self-auto"
        >
          <PlayCircle className="w-4 h-4" />
          <span>New Interview</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by role or title..."
            className="w-full bg-dark-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {['all', 'technical', 'behavioral', 'mixed'].map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                filterType === t
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40'
                  : 'glass-card border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Interview List */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl border border-slate-800 text-slate-500 text-xs">
          No interview sessions found matching your criteria.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(it => (
            <div
              key={it._id}
              onClick={() => {
                onSelectInterview(it._id);
                if (it.status === 'REPORT_GENERATED' || it.status === 'COMPLETED') {
                  onNavigate('results');
                } else {
                  onNavigate('interview');
                }
              }}
              className="glass-card p-5 rounded-2xl border border-slate-800 hover:border-brand-500/40 hover:bg-slate-800/30 cursor-pointer transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono font-bold text-sm ${
                  it.score >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                  it.score >= 60 ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' :
                  'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  <span>{it.score ? `${Math.round(it.score)}%` : '—'}</span>
                  <span className="text-[9px] uppercase font-sans font-normal text-slate-400 -mt-0.5">Score</span>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-100 group-hover:text-brand-300 transition-colors">
                    {it.role}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                    <span className="capitalize">{it.type}</span>
                    <span>•</span>
                    <span className="capitalize">{it.difficulty}</span>
                    <span>•</span>
                    <span>{new Date(it.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-dark-900 border border-slate-800 text-slate-300">
                  {it.status.replace(/_/g, ' ')}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
