import React from 'react';
import { 
  Bot, 
  Sparkles, 
  TrendingUp, 
  FileCheck2, 
  BrainCircuit, 
  Target, 
  ShieldCheck, 
  ArrowRight, 
  Zap, 
  Sliders,
  CheckCircle2,
  Mic,
  Award
} from 'lucide-react';

export const LandingPage = ({ onNavigate }) => {
  return (
    <div className="space-y-24 py-8">
      {/* Hero Section */}
      <section className="relative text-center max-w-4xl mx-auto px-4 pt-12 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-semibold uppercase tracking-wider mb-8 animate-pulse-slow">
          <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
          Next-Generation AI Interview Intelligence
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
          Practice. Adapt. <br />
          <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-accent-cyan bg-clip-text text-transparent">
            Improve.
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Not another sequential chatbot. InterviewAI analyzes your resume and job description, formulates an adaptive interview strategy, probes deep into your architectural choices, and dynamically calibrates difficulty in real time.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => onNavigate('register')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-cyan hover:from-brand-500 hover:to-accent-cyan shadow-xl shadow-brand-600/30 hover:shadow-brand-500/50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 group"
          >
            <span>Start Practice Interview</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => onNavigate('login')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-medium text-slate-200 glass-card hover:bg-slate-800/80 border border-slate-700/80 hover:border-slate-500 transition-all flex items-center justify-center"
          >
            Candidate Sign In
          </button>
        </div>

        {/* Feature Badges */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
          {[
            { icon: BrainCircuit, label: 'Adaptive Difficulty', desc: '1-5 scale dynamically adjusted' },
            { icon: FileCheck2, label: 'Resume-Aware', desc: 'References actual projects' },
            { icon: Sliders, label: 'Multi-Factor Scoring', desc: 'Accuracy, depth & clarity' },
            { icon: Target, label: 'Target Job Matrix', desc: 'Maps JD required skills' },
          ].map((item, idx) => (
            <div key={idx} className="glass-card p-4 rounded-xl border border-slate-800/80">
              <item.icon className="w-5 h-5 text-accent-cyan mb-2" />
              <div className="font-semibold text-sm text-slate-200">{item.label}</div>
              <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Adaptive Decision Engine Showcase */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="glass-panel p-8 sm:p-12 rounded-2xl border border-brand-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-cyan">How It Works</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
              The Adaptive Cognitive Loop
            </h2>
            <p className="text-slate-400 text-sm mt-3">
              Standard interview bots ask static question lists. InterviewAI maintains context, remembers candidate claims, and selects the next question strategically.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            <div className="glass-card p-5 rounded-xl border border-slate-800 text-center">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-3 font-mono font-bold">1</div>
              <h4 className="font-semibold text-slate-200 text-sm">Answer Received</h4>
              <p className="text-xs text-slate-400 mt-1">Full text or real-time voice speech transcription</p>
            </div>

            <div className="hidden md:flex justify-center text-slate-600">
              <ArrowRight className="w-6 h-6 text-brand-400 animate-pulse" />
            </div>

            <div className="glass-card p-5 rounded-xl border border-brand-500/30 text-center bg-brand-500/5">
              <div className="w-10 h-10 rounded-lg bg-accent-cyan/20 text-accent-cyan flex items-center justify-center mx-auto mb-3 font-mono font-bold">2</div>
              <h4 className="font-semibold text-slate-200 text-sm">Evaluator Agent</h4>
              <p className="text-xs text-slate-400 mt-1">Computes accuracy, depth, confidence, and detected claims</p>
            </div>

            <div className="hidden md:flex justify-center text-slate-600">
              <ArrowRight className="w-6 h-6 text-brand-400 animate-pulse" />
            </div>

            <div className="glass-card p-5 rounded-xl border border-emerald-500/30 text-center bg-emerald-500/5">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3 font-mono font-bold">3</div>
              <h4 className="font-semibold text-slate-200 text-sm">Adaptive Next Step</h4>
              <p className="text-xs text-slate-400 mt-1">Elevates difficulty, requests clarification, or probes weak areas</p>
            </div>
          </div>

          {/* Example Dialogue Box */}
          <div className="mt-10 p-6 rounded-xl bg-dark-950/80 border border-slate-800/90 text-left font-mono text-xs space-y-4">
            <div className="flex items-start gap-3">
              <span className="text-brand-400 font-bold shrink-0">AI INTERVIEWER:</span>
              <span className="text-slate-300">"You mentioned using Redis in your project. How did you handle cache invalidation and prevent thundering herd spikes?"</span>
            </div>
            <div className="flex items-start gap-3 border-l-2 border-brand-500 pl-4 py-1">
              <span className="text-accent-emerald font-bold shrink-0">CANDIDATE:</span>
              <span className="text-slate-300">"We implemented probabilistic early expiration (XFetch) and combined it with distributed mutex locks for recomputing hot keys."</span>
            </div>
            <div className="flex items-start gap-3 text-slate-400 pt-2 border-t border-slate-800">
              <span className="text-accent-cyan font-bold shrink-0">DECISION:</span>
              <span>Score: 92/100 (Deep understanding detected) → Elevated Difficulty to Level 4 (Advanced Distributed Consensus)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Modes Grid */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-violet">Comprehensive Coverage</span>
          <h2 className="text-3xl font-bold text-white mt-1">Four Distinct Interview Modes</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Technical",
              color: "border-blue-500/30 text-blue-400",
              items: ["Data Structures & Algorithms", "System Design & Scale", "Backend & APIs", "Databases & OS", "Cloud & Cybersecurity"]
            },
            {
              title: "Behavioral",
              color: "border-purple-500/30 text-purple-400",
              items: ["Leadership & Ownership", "Conflict Resolution", "Failure & Postmortems", "Navigating Ambiguity", "Cross-team Collaboration"]
            },
            {
              title: "HR & Culture",
              color: "border-emerald-500/30 text-emerald-400",
              items: ["Career Trajectory", "Core Strengths & Growth", "Motivation & Role Fit", "Work Style & Integrity", "Compensation Alignment"]
            },
            {
              title: "Mixed Simulation",
              color: "border-amber-500/30 text-amber-400",
              items: ["Full Real-World Loop", "Icebreaker & Background", "Deep Architecture Dive", "Situational Dilemmas", "Executive Wrap-Up"]
            }
          ].map((mode, i) => (
            <div key={i} className={`glass-card p-6 rounded-2xl border ${mode.color} glass-card-hover`}>
              <h3 className={`text-lg font-bold ${mode.color} mb-4`}>{mode.title}</h3>
              <ul className="space-y-2 text-xs text-slate-300">
                {mode.items.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="max-w-4xl mx-auto px-4 text-center pb-12">
        <div className="glass-panel p-10 sm:p-14 rounded-3xl border border-brand-500/30 relative">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to experience a real technical interview?
          </h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto mb-8">
            Upload your resume, paste a target job description, and let our adaptive AI test your readiness today.
          </p>
          <button
            onClick={() => onNavigate('register')}
            className="px-8 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-600/40 hover:scale-105 active:scale-95 transition-all"
          >
            Create Free Account Now
          </button>
        </div>
      </section>
    </div>
  );
};
