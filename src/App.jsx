import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Sidebar
import Sidebar from './components/Sidebar';

// Pages
import Dashboard from './pages/Dashboard';
import Browse from './pages/Browse';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Leaderboard from './pages/Leaderboard';
import Calendar from './pages/Calendar';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';

// Protected Route and Layout Wrapper
const MainLayout = ({ children }) => {
  const { user, token, loading } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!token || !user) {
        navigate('/auth');
      } else if (!user.teaches || user.teaches.length === 0) {
        navigate('/onboarding');
      }
    }
  }, [user, token, loading]);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-app)' }}>
        <h3 style={{ color: 'var(--text-muted)' }}>Loading SkillSwap...</h3>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

// Google OAuth Callback Handler Page
const GoogleCallback = () => {
  const { connectGoogleCalendar, showToast } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    if (code) {
      const processCallback = async () => {
        const success = await connectGoogleCalendar(code);
        if (success) {
          navigate('/profile');
        } else {
          navigate('/profile');
        }
      };
      processCallback();
    } else {
      showToast('No authorization code found', 'error');
      navigate('/profile');
    }
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-app)' }}>
      <h3 style={{ color: 'var(--text-muted)' }}>Processing Google OAuth integration...</h3>
    </div>
  );
};

function AppContent() {
  return (
    <Routes>
      {/* Auth Screen */}
      <Route path="/auth" element={<Auth />} />

      {/* Onboarding Screen */}
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Google Callback */}
      <Route path="/google-callback" element={<GoogleCallback />} />

      {/* Dashboard Landing */}
      <Route path="/" element={
        <MainLayout>
          <Dashboard />
        </MainLayout>
      } />

      {/* Browse Matching Directory */}
      <Route path="/browse" element={
        <MainLayout>
          <Browse />
        </MainLayout>
      } />

      {/* Public / Private Profile view */}
      <Route path="/profile" element={
        <MainLayout>
          <Profile />
        </MainLayout>
      } />
      <Route path="/profile/:id" element={
        <MainLayout>
          <Profile />
        </MainLayout>
      } />

      {/* Chat Messages */}
      <Route path="/messages" element={
        <MainLayout>
          <Messages />
        </MainLayout>
      } />

      {/* Calendar sessions tracker */}
      <Route path="/sessions" element={
        <MainLayout>
          <Calendar />
        </MainLayout>
      } />

      {/* Leaderboard statistics */}
      <Route path="/leaderboard" element={
        <MainLayout>
          <Leaderboard />
        </MainLayout>
      } />
    </Routes>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}

export default App;
