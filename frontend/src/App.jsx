import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ResumePage } from './pages/ResumePage';
import { JobSetupPage } from './pages/JobSetupPage';
import { InterviewSetupPage } from './pages/InterviewSetupPage';
import { InterviewPage } from './pages/InterviewPage';
import { ResultsPage } from './pages/ResultsPage';
import { HistoryPage } from './pages/HistoryPage';
import { ProfilePage } from './pages/ProfilePage';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPath, setCurrentPath] = useState('landing');
  const [activeInterviewId, setActiveInterviewId] = useState(null);

  // Sync initial path with user authentication state
  useEffect(() => {
    if (!loading) {
      if (user && (currentPath === 'landing' || currentPath === 'login' || currentPath === 'register')) {
        setCurrentPath('dashboard');
      } else if (!user && currentPath !== 'landing' && currentPath !== 'login' && currentPath !== 'register') {
        setCurrentPath('landing');
      }
    }
  }, [user, loading]);

  const navigate = (path) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentPath(path);
  };

  const handleStartInterview = (interviewId) => {
    setActiveInterviewId(interviewId);
    navigate('interview');
  };

  const handleFinishInterview = (interviewId) => {
    setActiveInterviewId(interviewId);
    navigate('results');
  };

  const handleSelectInterview = (interviewId) => {
    setActiveInterviewId(interviewId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-950 text-slate-100 selection:bg-brand-500 selection:text-white">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        {currentPath === 'landing' && <LandingPage onNavigate={navigate} />}
        {currentPath === 'login' && <LoginPage onNavigate={navigate} />}
        {currentPath === 'register' && <RegisterPage onNavigate={navigate} />}

        {/* Protected Pages */}
        {currentPath === 'dashboard' && (
          <DashboardPage
            onNavigate={navigate}
            onSelectInterview={handleSelectInterview}
          />
        )}
        {currentPath === 'resume' && <ResumePage onNavigate={navigate} />}
        {currentPath === 'jobs' && <JobSetupPage onNavigate={navigate} />}
        {currentPath === 'setup' && (
          <InterviewSetupPage
            onNavigate={navigate}
            onStartInterview={handleStartInterview}
          />
        )}
        {currentPath === 'interview' && activeInterviewId && (
          <InterviewPage
            interviewId={activeInterviewId}
            onFinishInterview={handleFinishInterview}
          />
        )}
        {currentPath === 'results' && activeInterviewId && (
          <ResultsPage
            interviewId={activeInterviewId}
            onNavigate={navigate}
          />
        )}
        {currentPath === 'history' && (
          <HistoryPage
            onNavigate={navigate}
            onSelectInterview={handleSelectInterview}
          />
        )}
        {currentPath === 'profile' && <ProfilePage />}
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
