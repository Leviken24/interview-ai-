import React, { useState, useEffect } from 'react';
import { resumeApi } from '../services/api';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  Code, 
  Briefcase, 
  GraduationCap, 
  Sparkles, 
  AlertCircle, 
  Loader2, 
  Edit3,
  Bot
} from 'lucide-react';

export const ResumePage = ({ onNavigate }) => {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [rawText, setRawText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchResume();
  }, []);

  const fetchResume = async () => {
    try {
      setLoading(true);
      const res = await resumeApi.getResume();
      setResume(res.data.resume);
    } catch (err) {
      // If 404, just no resume uploaded yet
      if (err.response?.status !== 404) {
        console.error('Error fetching resume:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const res = await resumeApi.uploadResume(formData, true);
      setResume(res.data.resume);
      setSuccess('Resume analyzed and parsed successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload and analyze PDF resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleTextSubmit = async (e) => {
    e.preventDefault();
    if (!rawText.trim()) {
      setError('Please enter your resume text.');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const res = await resumeApi.uploadResume({ rawText, fileName: 'Manual Entry' }, false);
      setResume(res.data.resume);
      setSuccess('Resume analyzed and parsed successfully!');
      setShowTextInput(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze resume text.');
    } finally {
      setUploading(false);
    }
  };

  const parsed = resume?.parsedData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20">
            Resume Intelligence
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-2">
            Resume Analysis & Memory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            InterviewAI extracts structured projects, frameworks, and tools to construct tailored questions.
          </p>
        </div>

        <button
          onClick={() => setShowTextInput(!showTextInput)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold glass-card border border-slate-700 hover:border-slate-500 text-slate-200 transition-all self-start md:self-auto"
        >
          <Edit3 className="w-4 h-4 text-brand-400" />
          {showTextInput ? 'Upload PDF Instead' : 'Paste Raw Text'}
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

      {/* Upload Zone / Text Area */}
      {showTextInput ? (
        <form onSubmit={handleTextSubmit} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Paste Resume Content</h3>
            <span className="text-xs text-slate-400">Plain text or Markdown</span>
          </div>
          <textarea
            rows={10}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste your resume contents here including skills, work experience, projects, and education..."
            className="w-full bg-dark-900 border border-slate-700/80 rounded-xl p-4 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={uploading}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Analyze Resume</span>
          </button>
        </form>
      ) : (
        <div className="glass-panel p-8 rounded-2xl border border-dashed border-slate-700 hover:border-brand-500/60 transition-all text-center">
          <input
            type="file"
            id="resume-file"
            accept=".pdf,.txt,.docx"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="resume-file" className="cursor-pointer flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4 group-hover:scale-105 transition-transform">
              {uploading ? (
                <Loader2 className="w-8 h-8 animate-spin text-accent-cyan" />
              ) : (
                <Upload className="w-8 h-8" />
              )}
            </div>
            <h3 className="text-base font-bold text-white mb-1">
              {uploading ? 'Extracting & Analyzing PDF Resume...' : 'Upload PDF Resume'}
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mb-4">
              Drag and drop your resume file or click to browse. Supports PDF documents up to 10MB.
            </p>
            <span className="px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-500 transition-colors">
              Choose File
            </span>
          </label>
        </div>
      )}

      {/* Structured Resume Analysis View */}
      {loading ? (
        <div className="py-12 flex justify-center text-xs text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-brand-400" />
        </div>
      ) : parsed ? (
        <div className="space-y-6">
          {/* AI Personalized Questioning Preview Banner */}
          <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/30 flex items-start gap-3">
            <Bot className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300">
              <span className="font-semibold text-white">AI Interviewer Context Active:</span> Questions in your upcoming sessions will directly probe your projects (e.g.{' '}
              <span className="text-brand-300 font-medium">"{parsed.projects?.[0]?.title || 'your key project'}"</span>) and your specific tech stack ({parsed.skills?.slice(0, 4).join(', ')}).
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Profile & Skills */}
            <div className="space-y-6">
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand-400" />
                  Candidate Profile
                </h3>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-500 block">Name:</span>
                    <span className="text-slate-200 font-semibold">{parsed.name || 'Candidate'}</span>
                  </div>
                  {parsed.email && (
                    <div>
                      <span className="text-slate-500 block">Email:</span>
                      <span className="text-slate-300 font-mono">{parsed.email}</span>
                    </div>
                  )}
                  {parsed.summary && (
                    <div>
                      <span className="text-slate-500 block">Summary:</span>
                      <span className="text-slate-300">{parsed.summary}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Skills Matrix */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Code className="w-4 h-4 text-accent-cyan" />
                  Extracted Tech Stack
                </h3>
                
                {parsed.programmingLanguages?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">Languages</span>
                    <div className="flex flex-wrap gap-1.5">
                      {parsed.programmingLanguages.map((l, i) => (
                        <span key={i} className="px-2.5 py-0.5 rounded-lg text-xs bg-blue-500/10 text-blue-300 border border-blue-500/20">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {parsed.frameworks?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">Frameworks</span>
                    <div className="flex flex-wrap gap-1.5">
                      {parsed.frameworks.map((f, i) => (
                        <span key={i} className="px-2.5 py-0.5 rounded-lg text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {parsed.tools?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">Tools & Cloud</span>
                    <div className="flex flex-wrap gap-1.5">
                      {parsed.tools.map((t, i) => (
                        <span key={i} className="px-2.5 py-0.5 rounded-lg text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Projects & Experience (2 cols) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Projects */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-violet" />
                  Verified Projects ({parsed.projects?.length || 0})
                </h3>

                {parsed.projects?.length === 0 ? (
                  <p className="text-xs text-slate-500">No project details identified.</p>
                ) : (
                  <div className="space-y-3">
                    {parsed.projects?.map((p, idx) => (
                      <div key={idx} className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between mb-1.5">
                          <h4 className="text-sm font-semibold text-slate-100">{p.title}</h4>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed mb-3">{p.description}</p>
                        {p.technologies?.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {p.technologies.map((t, i) => (
                              <span key={i} className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Work Experience */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-accent-amber" />
                  Work Experience
                </h3>

                {parsed.experience?.length === 0 ? (
                  <p className="text-xs text-slate-500">No work experience sections detected.</p>
                ) : (
                  <div className="space-y-3">
                    {parsed.experience?.map((exp, idx) => (
                      <div key={idx} className="glass-card p-4 rounded-xl border border-slate-800">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm font-semibold text-slate-100">{exp.role}</h4>
                          <span className="text-xs text-slate-400 font-mono">{exp.duration}</span>
                        </div>
                        <div className="text-xs text-brand-400 font-medium mb-2">{exp.company}</div>
                        <p className="text-xs text-slate-300 leading-relaxed">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Education */}
              {parsed.education?.length > 0 && (
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-blue-400" />
                    Education
                  </h3>
                  <div className="space-y-2">
                    {parsed.education.map((ed, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-200">{ed.degree}</span>
                        <span className="text-slate-400">{ed.institution} {ed.year && `• ${ed.year}`}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel p-12 text-center rounded-2xl border border-slate-800 text-slate-500 text-xs">
          Upload a resume above to activate personalized, resume-aware questioning.
        </div>
      )}
    </div>
  );
};
