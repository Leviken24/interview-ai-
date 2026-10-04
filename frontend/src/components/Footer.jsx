import React from 'react';
import { Bot, Shield, Cpu, Sparkles } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-dark-950/90 py-10 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-cyan flex items-center justify-center text-white">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-slate-200">InterviewAI</span>
              <p className="text-xs text-slate-500">Realistic adaptive AI interview simulation platform.</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-accent-cyan" />
              Dynamic Adaptive Questioning
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-accent-emerald" />
              Private & Secure
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent-violet" />
              Multi-factor Evaluation
            </span>
          </div>

          <div className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} InterviewAI. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
