import React, { useState, useEffect, useRef } from 'react';
import { interviewApi } from '../services/api';
import { playSpeech, stopSpeech, createSpeechRecognizer } from '../utils/speech';
import { 
  Bot, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Send, 
  Clock, 
  Sparkles, 
  BrainCircuit, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Layers,
  Flag,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

const DIFFICULTY_LABELS = {
  1: { name: 'Beginner', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  2: { name: 'Basic', color: 'text-teal-400 bg-teal-500/10 border-teal-500/20' },
  3: { name: 'Intermediate', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
  4: { name: 'Advanced', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
  5: { name: 'Expert', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
};

export const InterviewPage = ({ interviewId, onFinishInterview }) => {
  const [interview, setInterview] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluatingMessage, setEvaluatingMessage] = useState('Evaluating response...');
  const [error, setError] = useState('');

  // Voice States
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognizerRef = useRef(null);

  // Timer State
  const [secondsRemaining, setSecondsRemaining] = useState(1800); // 30 min default
  const timerRef = useRef(null);

  // Adaptive notification
  const [adaptiveNotice, setAdaptiveNotice] = useState(null);

  useEffect(() => {
    initInterview();
    return () => {
      stopSpeech();
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [interviewId]);

  const initInterview = async () => {
    try {
      setLoading(true);
      setError('');

      // Start interview (authoritative state machine transition)
      const res = await interviewApi.startInterview(interviewId);
      setInterview(res.data.interview);
      setCurrentQuestion(res.data.question);

      // Initialize remaining seconds based on duration
      const durationMins = res.data.interview?.duration || 30;
      setSecondsRemaining(durationMins * 60);

      // Speak question if voice enabled
      if (res.data.question?.question && isVoiceActive) {
        speakQuestion(res.data.question.question);
      }

      // Start Countdown Timer
      startTimer(durationMins * 60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start interview.');
    } finally {
      setLoading(false);
    }
  };

  const startTimer = (initialSecs) => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleConclude();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const speakQuestion = (text) => {
    stopSpeech();
    setIsSpeaking(true);
    playSpeech(
      text,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const toggleSpeechOutput = () => {
    if (isVoiceActive) {
      stopSpeech();
      setIsSpeaking(false);
      setIsVoiceActive(false);
    } else {
      setIsVoiceActive(true);
      if (currentQuestion?.question) {
        speakQuestion(currentQuestion.question);
      }
    }
  };

  const toggleListening = () => {
    if (isListening) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setIsListening(false);
    } else {
      const recognizer = createSpeechRecognizer(
        (result) => {
          setTranscript((prev) => {
            // Append clean transcript
            const clean = result.text.trim();
            if (!prev.includes(clean)) {
              return prev ? `${prev} ${clean}` : clean;
            }
            return prev;
          });
        },
        (err) => {
          console.error('STT Error:', err);
          setIsListening(false);
        },
        () => setIsListening(false)
      );

      if (recognizer) {
        recognizerRef.current = recognizer;
        recognizer.start();
        setIsListening(true);
      } else {
        alert('Voice speech recognition is not supported in this browser. Please use text input.');
      }
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!transcript.trim()) {
      setError('Please provide an answer before submitting.');
      return;
    }

    // Stop active audio
    stopSpeech();
    setIsSpeaking(false);
    if (isListening && recognizerRef.current) {
      recognizerRef.current.stop();
      setIsListening(false);
    }

    setEvaluating(true);
    setEvaluatingMessage('Evaluating response with Evaluator Agent...');
    setError('');

    try {
      const previousDiff = interview?.currentDifficulty || 3;
      const res = await interviewApi.submitAnswer(interviewId, transcript.trim());

      setTranscript('');

      if (res.data.isFinished) {
        // Complete interview celebration!
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 }
        });
        onFinishInterview(interviewId);
        return;
      }

      setInterview(prev => ({
        ...prev,
        currentDifficulty: res.data.currentDifficulty,
        currentSection: res.data.currentSection,
        currentQuestionIndex: res.data.currentQuestionIndex,
        totalQuestions: res.data.totalQuestions
      }));

      setCurrentQuestion(res.data.nextQuestion);

      // Adaptive difficulty change alert
      if (res.data.currentDifficulty > previousDiff) {
        setAdaptiveNotice({
          type: 'increase',
          text: `Strong performance! Difficulty elevated to Level ${res.data.currentDifficulty} (${DIFFICULTY_LABELS[res.data.currentDifficulty]?.name}).`
        });
      } else if (res.data.currentDifficulty < previousDiff) {
        setAdaptiveNotice({
          type: 'decrease',
          text: `Calibrating difficulty to Level ${res.data.currentDifficulty} (${DIFFICULTY_LABELS[res.data.currentDifficulty]?.name}) to reinforce fundamentals.`
        });
      } else {
        setAdaptiveNotice(null);
      }

      // Auto speak next question if enabled
      if (isVoiceActive && res.data.nextQuestion?.question) {
        speakQuestion(res.data.nextQuestion.question);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit answer. Please try again.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleConclude = async () => {
    if (!window.confirm('Are you sure you want to conclude the interview and generate your performance report?')) {
      return;
    }

    stopSpeech();
    setEvaluating(true);
    setEvaluatingMessage('Synthesizing final evaluation and personalized study plan...');

    try {
      await interviewApi.finishInterview(interviewId);
      onFinishInterview(interviewId);
    } catch (err) {
      setError('Failed to finalize interview.');
      setEvaluating(false);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-accent-cyan">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        <p className="text-sm font-semibold text-slate-200">Initializing adaptive interview environment...</p>
        <p className="text-xs text-slate-400">Loading strategy and formulating initial questions</p>
      </div>
    );
  }

  const currentDiff = interview?.currentDifficulty || currentQuestion?.difficulty || 3;
  const diffInfo = DIFFICULTY_LABELS[currentDiff] || DIFFICULTY_LABELS[3];
  const qIndex = (interview?.currentQuestionIndex || 0) + 1;
  const qTotal = interview?.totalQuestions || 8;
  const progressPct = Math.round((qIndex / qTotal) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner Alert (when adaptive changes happen) */}
      {adaptiveNotice && (
        <div className={`p-3.5 rounded-xl text-xs flex items-center justify-between border animate-fade-in ${
          adaptiveNotice.type === 'increase'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
        }`}>
          <div className="flex items-center gap-2">
            {adaptiveNotice.type === 'increase' ? (
              <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <TrendingDown className="w-4 h-4 text-indigo-400 shrink-0" />
            )}
            <span>{adaptiveNotice.text}</span>
          </div>
          <button onClick={() => setAdaptiveNotice(null)} className="text-slate-400 hover:text-white text-xs">
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main 3-Column Interview Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: AI Interviewer Avatar & Persona (3 cols) */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6 text-center">
          {/* Avatar Ring */}
          <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
            {/* Glowing outer animation when speaking */}
            <div className={`absolute inset-0 rounded-full transition-all duration-700 ${
              isSpeaking
                ? 'bg-gradient-to-tr from-accent-cyan via-brand-500 to-indigo-600 blur-lg opacity-60 animate-pulse'
                : evaluating
                ? 'bg-gradient-to-tr from-amber-500 to-rose-500 blur-lg opacity-40 animate-pulse'
                : 'bg-slate-800/50 blur-sm opacity-20'
            }`} />

            <div className="relative w-28 h-28 rounded-full bg-dark-900 border-2 border-slate-700/80 flex flex-col items-center justify-center p-3 shadow-inner">
              <Bot className={`w-10 h-10 transition-colors ${
                isSpeaking ? 'text-accent-cyan scale-110' : evaluating ? 'text-amber-400' : 'text-slate-400'
              }`} />

              {/* Speaking Waveform Bars */}
              {isSpeaking ? (
                <div className="flex items-center gap-1 mt-2 h-4">
                  <span className="w-1 bg-accent-cyan rounded-full voice-bar" style={{ animationDelay: '0.1s' }} />
                  <span className="w-1 bg-accent-cyan rounded-full voice-bar" style={{ animationDelay: '0.3s' }} />
                  <span className="w-1 bg-accent-cyan rounded-full voice-bar" style={{ animationDelay: '0.2s' }} />
                  <span className="w-1 bg-accent-cyan rounded-full voice-bar" style={{ animationDelay: '0.4s' }} />
                </div>
              ) : (
                <span className="text-[10px] text-slate-500 mt-2 font-mono">Ready</span>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white text-base">Alex Morgan</h3>
            <p className="text-xs text-brand-400 font-medium">Principal Interviewer AI</p>
            <p className="text-[11px] text-slate-400 mt-1">Adaptive Talent Assessment</p>
          </div>

          {/* Voice Output Toggle */}
          <div className="pt-2 border-t border-slate-800">
            <button
              onClick={toggleSpeechOutput}
              className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                isVoiceActive
                  ? 'bg-brand-500/15 border-brand-500/40 text-brand-300'
                  : 'bg-dark-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {isVoiceActive ? <Volume2 className="w-4 h-4 text-accent-cyan" /> : <VolumeX className="w-4 h-4" />}
              <span>{isVoiceActive ? 'Voice Readout On' : 'Voice Readout Off'}</span>
            </button>
          </div>

          {/* State Indicator Badge */}
          <div className="p-3 rounded-xl bg-dark-900/90 border border-slate-800 text-[11px] text-slate-400">
            {evaluating ? (
              <span className="text-amber-400 flex items-center justify-center gap-1.5 font-semibold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Evaluating response...
              </span>
            ) : isSpeaking ? (
              <span className="text-accent-cyan flex items-center justify-center gap-1.5 font-semibold">
                <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                Interviewer speaking...
              </span>
            ) : isListening ? (
              <span className="text-emerald-400 flex items-center justify-center gap-1.5 font-semibold">
                <Mic className="w-3.5 h-3.5 animate-pulse" />
                Listening to candidate...
              </span>
            ) : (
              <span className="text-slate-400">Awaiting candidate answer</span>
            )}
          </div>
        </div>

        {/* CENTER COLUMN: Current Question & Answer Input (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Question Card */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-brand-500/15 text-brand-300 border border-brand-500/30">
                  Question {qIndex} of {qTotal}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  {currentQuestion?.category || 'Technical'} • {currentQuestion?.topic || 'Core'}
                </span>
              </div>

              {/* Read Aloud Button */}
              <button
                onClick={() => currentQuestion?.question && speakQuestion(currentQuestion.question)}
                title="Read question aloud"
                className="p-1.5 rounded-lg text-slate-400 hover:text-accent-cyan hover:bg-slate-800 transition-colors"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Question Text */}
            <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
              "{currentQuestion?.question || 'Please tell me about your background and recent projects.'}"
            </h2>

            {/* Resume Specific badge */}
            {currentQuestion?.isResumeSpecific && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-violet/10 text-accent-violet border border-accent-violet/20 text-[11px] font-medium">
                <Sparkles className="w-3 h-3" />
                Resume Project Deep-Dive
              </div>
            )}
          </div>

          {/* Answer Form */}
          <form onSubmit={handleSubmitAnswer} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>Your Answer</span>
                {isListening && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-normal">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    Transcribing voice...
                  </span>
                )}
              </label>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="font-mono">{transcript.trim().split(/\s+/).filter(Boolean).length} words</span>
                
                {/* Voice Input Mic Toggle */}
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
                    isListening
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse'
                      : 'bg-dark-900 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-accent-cyan" />}
                  <span>{isListening ? 'Stop Mic' : 'Voice Input'}</span>
                </button>
              </div>
            </div>

            <textarea
              rows={8}
              required
              disabled={evaluating}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Type your detailed answer or click Voice Input to speak naturally. Explain your thought process, architecture decisions, trade-offs, and metrics..."
              className="w-full bg-dark-900/90 border border-slate-700/80 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 disabled:opacity-50"
            />

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleConclude}
                disabled={evaluating}
                className="text-xs font-semibold text-slate-400 hover:text-accent-rose flex items-center gap-1.5 transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Conclude Interview Early</span>
              </button>

              <button
                type="submit"
                disabled={evaluating || !transcript.trim()}
                className="px-6 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-cyan hover:from-brand-500 hover:to-accent-cyan shadow-lg shadow-brand-600/30 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {evaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Evaluating Answer...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Answer</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Interview Info, Timer, Adaptive Meter (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Live Timer Card */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-semibold">
                <Clock className="w-3.5 h-3.5 text-accent-cyan" />
                Time Remaining
              </span>
              <span className="font-mono text-[10px] uppercase">
                {interview?.duration || 30}m Total
              </span>
            </div>
            
            <div className={`text-3xl font-extrabold font-mono tracking-wider ${
              secondsRemaining < 300 ? 'text-rose-400 animate-pulse' : 'text-white'
            }`}>
              {formatTime(secondsRemaining)}
            </div>

            {/* Progress Bar */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Progress</span>
                <span>{progressPct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-dark-900 border border-slate-800 overflow-hidden">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-gradient-to-r from-brand-600 to-accent-cyan transition-all duration-500"
                />
              </div>
            </div>
          </div>

          {/* Current Adaptive Difficulty Meter */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Difficulty Calibrator</span>
              <span className="text-[10px] font-mono text-accent-cyan">Adaptive Engine</span>
            </div>

            <div className={`px-3 py-2 rounded-xl border flex items-center justify-between ${diffInfo.color}`}>
              <div>
                <div className="text-[10px] uppercase font-bold tracking-wider">Level {currentDiff} of 5</div>
                <div className="text-sm font-bold text-white">{diffInfo.name}</div>
              </div>
              <BrainCircuit className="w-5 h-5 opacity-80" />
            </div>

            {/* Mini Difficulty Dots */}
            <div className="flex gap-1.5 pt-1">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <div
                  key={lvl}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    lvl <= currentDiff ? 'bg-accent-cyan' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Session Overview */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 text-xs">
            <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
              Session Architecture
            </h4>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Role:</span>
                <span className="text-slate-200 font-semibold truncate max-w-[150px]">{interview?.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Type:</span>
                <span className="text-slate-200 font-semibold capitalize">{interview?.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Section:</span>
                <span className="text-brand-300 font-medium truncate max-w-[150px]">
                  {interview?.currentSection || 'Technical'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
