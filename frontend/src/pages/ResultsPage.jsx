import React, { useState, useEffect } from 'react';
import { interviewApi } from '../services/api';
import { 
  Award, 
  BrainCircuit, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  RotateCcw, 
  ArrowLeft, 
  TrendingUp, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  MessageSquare, 
  Clock, 
  HelpCircle,
  Loader2
} from 'lucide-react';

export const ResultsPage = ({ interviewId, onNavigate }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedAnswer, setExpandedAnswer] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResults();
  }, [interviewId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const res = await interviewApi.getResults(interviewId);
      setData(res.data);
    } catch (err) {
      console.error('Error fetching results:', err);
      setError('Failed to load interview report.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Synthesizing interview results & personalized improvement plan...</p>
      </div>
    );
  }

  const evaluation = data?.evaluation;
  const interview = data?.interview;
  const answers = data?.answers || [];

  const overallScore = evaluation?.overall || interview?.score || 0;
  const assessment = evaluation?.hiringAssessment || 'Borderline';

  const assessmentColors = {
    'Strong Hire': 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    'Hire': 'bg-teal-500/10 text-teal-300 border-teal-500/30',
    'Borderline': 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    'Needs Improvement': 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800">
        <div>
          <button
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Performance Assessment Report
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {interview?.role} • {interview?.type?.toUpperCase()} simulation • {new Date(interview?.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('setup')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-lg shadow-brand-600/30 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Simulation</span>
          </button>
        </div>
      </div>

      {/* Main Score & Hiring Assessment Summary Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Overall Score Radial / Badge (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-8 rounded-2xl border border-slate-800 text-center flex flex-col items-center justify-center space-y-4">
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Outer glow */}
            <div className={`absolute inset-0 rounded-full blur-xl opacity-30 ${
              overallScore >= 80 ? 'bg-emerald-500' : overallScore >= 65 ? 'bg-brand-500' : 'bg-amber-500'
            }`} />
            
            <div className="relative w-32 h-32 rounded-full bg-dark-900 border-4 border-slate-800 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold text-white font-mono">{Math.round(overallScore)}%</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Overall</span>
            </div>
          </div>

          <div>
            <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
              assessmentColors[assessment] || assessmentColors['Borderline']
            }`}>
              {assessment}
            </span>
            <p className="text-[10px] text-slate-500 mt-2 max-w-xs">
              AI Simulation assessment benchmarked for {interview?.role}.
            </p>
          </div>
        </div>

        {/* Right: Multi-Factor Competency Breakdown (8 cols) */}
        <div className="lg:col-span-8 glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-accent-cyan" />
            Multi-Dimensional Performance Breakdown
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Technical Knowledge', value: evaluation?.technical || 0, color: 'bg-blue-500' },
              { label: 'Problem Solving', value: evaluation?.problemSolving || 0, color: 'bg-emerald-500' },
              { label: 'Communication Clarity', value: evaluation?.communication || 0, color: 'bg-indigo-500' },
              { label: 'Confidence Estimate', value: evaluation?.confidence || 0, color: 'bg-purple-500' },
              { label: 'Project Depth', value: evaluation?.projectKnowledge || 0, color: 'bg-teal-500' },
              { label: 'Job Description Fit', value: evaluation?.jobRelevance || 0, color: 'bg-cyan-500' },
            ].map((factor, idx) => (
              <div key={idx} className="space-y-1.5 glass-card p-3.5 rounded-xl border border-slate-800">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-300">{factor.label}</span>
                  <span className="text-white font-mono font-bold">{Math.round(factor.value)}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-dark-900 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(5, Math.min(100, factor.value))}%` }}
                    className={`h-full ${factor.color} rounded-full transition-all duration-500`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-4">
          <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Key Strengths Demonstrated
          </h3>
          <ul className="space-y-2 text-xs text-slate-200">
            {evaluation?.strengths?.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="glass-panel p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 space-y-4">
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Identified Knowledge Gaps
          </h3>
          <ul className="space-y-2 text-xs text-slate-200">
            {evaluation?.weaknesses?.map((w, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Personalized Improvement / Study Plan */}
      {evaluation?.studyPlan?.length > 0 && (
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-accent-violet/10 text-accent-violet border border-accent-violet/20">
                Personalized Roadmap
              </span>
              <h3 className="text-lg font-bold text-white mt-1 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-accent-violet" />
                Targeted Study & Practice Plan
              </h3>
            </div>
            <span className="text-xs text-slate-400">Preparation for Interview #2</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {evaluation.studyPlan.map((item, idx) => (
              <div key={idx} className="glass-card p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">{item.topic}</h4>
                  <span className="text-xs font-mono font-bold text-amber-400">{Math.round(item.score)}% Mastery</span>
                </div>

                {item.recommendations?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Action Items
                    </span>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {item.recommendations.map((rec, rIdx) => (
                        <li key={rIdx} className="flex items-start gap-1.5">
                          <span className="text-brand-400">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.practiceQuestions?.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80">
                    <span className="text-[11px] font-semibold text-accent-cyan uppercase tracking-wider block mb-1">
                      Recommended Practice Questions
                    </span>
                    <ul className="space-y-1 text-xs text-slate-300 italic">
                      {item.practiceQuestions.map((q, qIdx) => (
                        <li key={qIdx} className="text-slate-400">
                          "{q}"
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question-by-Question Review */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-brand-400" />
          Question-by-Question Breakdown ({answers.length})
        </h3>
        <p className="text-xs text-slate-400">
          Review individual answers, evaluator ratings, and targeted feedback.
        </p>

        <div className="space-y-3 pt-2">
          {answers.map((a, idx) => {
            const isExpanded = expandedAnswer === idx;
            const ev = a.evaluation || {};
            const qScore = Math.round(a.score || ev.overallPercentage || (ev.overall * 10) || 0);

            return (
              <div key={idx} className="glass-card rounded-xl border border-slate-800 overflow-hidden">
                <div
                  onClick={() => setExpandedAnswer(isExpanded ? null : idx)}
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-dark-900 border border-slate-700 text-xs font-mono font-bold flex items-center justify-center text-slate-300">
                      {idx + 1}
                    </span>
                    <div className="text-xs font-semibold text-slate-200 line-clamp-1 max-w-lg">
                      {a.questionText}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      qScore >= 80 ? 'text-emerald-400 bg-emerald-500/10' :
                      qScore >= 65 ? 'text-brand-400 bg-brand-500/10' :
                      'text-amber-400 bg-amber-500/10'
                    }`}>
                      {qScore}%
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 bg-dark-950/60 border-t border-slate-800 space-y-4 text-xs">
                    <div>
                      <span className="text-slate-500 font-semibold block mb-1">Your Response:</span>
                      <p className="text-slate-300 italic bg-dark-900/80 p-3 rounded-lg border border-slate-800/80 leading-relaxed">
                        "{a.transcript}"
                      </p>
                    </div>

                    {ev.feedback && (
                      <div>
                        <span className="text-brand-400 font-semibold block mb-1">Evaluator Feedback:</span>
                        <p className="text-slate-300 leading-relaxed">{ev.feedback}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800/80">
                      <div>
                        <span className="text-slate-500 block">Accuracy:</span>
                        <span className="text-white font-mono font-semibold">{ev.accuracy || 7}/10</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Relevance:</span>
                        <span className="text-white font-mono font-semibold">{ev.relevance || 7}/10</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Technical Depth:</span>
                        <span className="text-white font-mono font-semibold">{ev.technicalDepth || 7}/10</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Communication:</span>
                        <span className="text-white font-mono font-semibold">{ev.communication || 7}/10</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
