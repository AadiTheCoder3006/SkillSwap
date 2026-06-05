import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import ProfileCard from '../components/ProfileCard';
import RequestModal from '../components/RequestModal';
import ScheduleModal from '../components/ScheduleModal';
import FeedbackModal from '../components/FeedbackModal';
import UserProfileModal from '../components/UserProfileModal';
import Avatar from '../components/Avatar';
import { 
  Users, 
  Share2, 
  CheckCircle, 
  Smile, 
  ArrowUpRight,
  Calendar,
  Clock,
  Video,
  MapPin,
  MessageSquare
} from 'lucide-react';

const Dashboard = () => {
  const { 
    user, 
    sessions, 
    searchUsers, 
    connections,
    sendConnectionRequest, 
    scheduleSession,
    updateSessionStatus, 
    submitFeedback 
  } = useApp();
  
  const [recommendations, setRecommendations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All Skills');
  const [requestModalUser, setRequestModalUser] = useState(null);
  const [scheduleModalUser, setScheduleModalUser] = useState(null);
  const [feedbackModalSession, setFeedbackModalSession] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);
  
  const navigate = useNavigate();

  // Load recommended peers
  const loadRecommendations = async () => {
    const list = await searchUsers({
      category: selectedCategory === 'All Skills' ? '' : selectedCategory
    });
    setRecommendations(list.slice(0, 4));
  };

  useEffect(() => {
    loadRecommendations();
  }, [selectedCategory, connections]);

  const handleConnectSubmit = async (receiverId, message) => {
    await sendConnectionRequest(receiverId, message);
  };

  const handleScheduleSubmit = async (sessionData) => {
    await scheduleSession(sessionData);
  };

  const handleFeedbackSubmit = async (feedbackData) => {
    await submitFeedback(feedbackData);
  };

  const activeSessions = sessions.filter(s => s.status === 'scheduled');
  
  // Format datetime-local string to clean printable date and time
  const formatDateTime = (dtStr) => {
    try {
      const dt = new Date(dtStr);
      return {
        month: dt.toLocaleString('default', { month: 'short' }),
        day: dt.getDate(),
        weekday: dt.toLocaleString('default', { weekday: 'short' }),
        time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
    } catch (e) {
      return { month: 'MAY', day: 24, weekday: 'SAT', time: '4:00 PM' };
    }
  };

  return (
    <div className="dashboard-grid">
      
      {/* Left Main Section */}
      <div>
        <Header />

        {/* Hero banner */}
        <div className="hero-banner">
          <div className="hero-text">
            <h2>Exchange skills. <span>Build connections.</span> Grow together.</h2>
            <p style={{ marginTop: '12px' }}>
              Share what you know. Learn what you love. Find the right college peers and start a meaningful swap.
            </p>
          </div>
          <div className="hero-img">
            {/* Simple neat SVG drawing representing peer learning */}
            <svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg">
              <circle cx="60" cy="80" r="25" fill="var(--primary)" opacity="0.8"/>
              <circle cx="140" cy="70" r="28" fill="#3b82f6" opacity="0.8"/>
              <path d="M 60 80 Q 100 40 140 70" stroke="var(--primary)" strokeWidth="3" fill="none" strokeDasharray="5,5"/>
              <text x="50" y="85" fill="white" fontWeight="bold" fontSize="14">🎓</text>
              <text x="132" y="76" fill="white" fontWeight="bold" fontSize="16">💻</text>
            </svg>
          </div>
        </div>

        {/* Stats Row */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon blue"><Users size={20} /></div>
            <div className="stat-info">
              <h3>1,248</h3>
              <p>Active Learners</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pink"><Share2 size={20} /></div>
            <div className="stat-info">
              <h3>732</h3>
              <p>Skills Shared</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple"><CheckCircle size={20} /></div>
            <div className="stat-info">
              <h3>{sessions.filter(s => s.status === 'completed').length + 2156}</h3>
              <p>Sessions Completed</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><Smile size={20} /></div>
            <div className="stat-info">
              <h3>98%</h3>
              <p>Satisfaction Rate</p>
            </div>
          </div>
        </div>

        {/* Recommends Panel */}
        <div style={{ marginBottom: '32px' }}>
          <div className="section-header">
            <h3>Find the right match for you</h3>
            <button 
              className="snapshot-link" 
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => navigate('/browse')}
            >
              View all
            </button>
          </div>

          {/* Inline Pills */}
          <div className="pills-container" style={{ marginBottom: '16px' }}>
            {['All Skills', 'Programming', 'Design', 'Music', 'Business', 'Language', 'Photography', 'Marketing', 'Finance', 'Art'].map((cat) => (
              <button 
                key={cat} 
                className={`pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {recommendations.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No recommended profiles in this category.</p>
          ) : (
            <div className="profiles-list">
              {recommendations.map(p => (
                <ProfileCard 
                  key={p._id}
                  profile={p}
                  onConnectClick={(user) => setRequestModalUser(user)}
                  onScheduleClick={(user) => setScheduleModalUser(user)}
                  onChatClick={(partner) => navigate('/messages', { state: { activePartner: partner } })}
                  onCardClick={(p) => setSelectedProfile(p)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Sessions List */}
        <div className="upcoming-sessions-section">
          <div className="section-header">
            <h3>Upcoming Sessions</h3>
            <button 
              className="snapshot-link" 
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => navigate('/sessions')}
            >
              View Calendar
            </button>
          </div>

          {activeSessions.length === 0 ? (
            <div className="card" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.85rem' }}>No upcoming sessions. Connect with peers to schedule a swap!</p>
            </div>
          ) : (
            activeSessions.map(session => {
              const dt = formatDateTime(session.date);
              return (
                <div key={session._id} className="session-strip-card">
                  <div className="session-strip-left">
                    <div className="session-date-tag">
                      <span>{dt.month}</span>
                      <span>{dt.day}</span>
                    </div>
                    <div className="session-strip-info">
                      <h4>{session.topic}</h4>
                      <div className="session-partner-meta">
                        <Avatar 
                          src={session.partner?.avatar} 
                          border={session.partner?.avatarBorder} 
                          size={40} 
                          className="session-partner-avatar" 
                        />
                        <span>with {session.partner?.name} ({dt.weekday})</span>
                      </div>
                    </div>
                  </div>

                  <div className="session-strip-mid">
                    <div className="session-meta-item">
                      <Clock size={14} />
                      <span>{dt.time} ({session.duration}m)</span>
                    </div>
                    <div className="session-meta-item">
                      {session.mode === 'online' ? <Video size={14} /> : <MapPin size={14} />}
                      <a 
                        href={session.mode === 'online' ? session.venueOrLink : '#'}
                        target={session.mode === 'online' ? "_blank" : undefined}
                        rel="noreferrer"
                        style={{ textDecoration: session.mode === 'online' ? 'underline' : 'none', color: 'var(--primary)' }}
                      >
                        {session.mode === 'online' ? 'Google Meet link' : session.venueOrLink}
                      </a>
                    </div>
                  </div>

                  <div className="session-strip-right">
                    <button 
                      className="btn-connect accepted"
                      style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                      onClick={() => updateSessionStatus(session._id, 'completed')}
                    >
                      Complete
                    </button>
                    <button 
                      className="btn-secondary" 
                      style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                      onClick={() => updateSessionStatus(session._id, 'cancelled')}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Recently Completed Swaps requiring feedback */}
        {sessions.filter(s => s.status === 'completed' && (
          (s.requester === user?._id && !s.feedbackCompleted.requester) ||
          (s.provider === user?._id && !s.feedbackCompleted.provider)
        )).length > 0 && (
          <div style={{ marginTop: '24px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', color: 'var(--danger)' }}>Swaps Awaiting Feedback</h3>
            {sessions.filter(s => s.status === 'completed' && (
              (s.requester === user?._id && !s.feedbackCompleted.requester) ||
              (s.provider === user?._id && !s.feedbackCompleted.provider)
            )).map(session => (
              <div key={session._id} className="session-strip-card" style={{ borderLeft: '4px solid var(--warning)' }}>
                <div className="session-strip-left">
                  <div className="session-strip-info">
                    <h4>{session.topic}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>with {session.partner?.name}</span>
                  </div>
                </div>
                <button 
                  className="btn-connect"
                  style={{ backgroundColor: 'var(--warning)', color: 'white' }}
                  onClick={() => setFeedbackModalSession(session)}
                >
                  Leave Feedback
                </button>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Right Sidebar Panels */}
      <div className="right-sidebar">
        
        {/* Your Skills snapshot */}
        <div className="snapshot-card">
          <div className="snapshot-header">
            <h3>Your Skills Snapshot</h3>
            <button className="snapshot-link" onClick={() => navigate('/profile')}>Edit Profile</button>
          </div>
          
          <div className="snapshot-list" style={{ marginBottom: '16px' }}>
            <div className="snapshot-list-title">You can teach</div>
            <div className="skill-tags">
              {user?.teaches && user.teaches.length > 0 ? (
                user.teaches.map(t => <span key={t} className="skill-tag teach">{t}</span>)
              ) : (
                <span className="skill-tag teach" style={{ opacity: 0.6 }}>List skills in edit profile!</span>
              )}
            </div>
          </div>

          <div className="snapshot-list" style={{ marginBottom: '16px' }}>
            <div className="snapshot-list-title">You want to learn</div>
            <div className="skill-tags">
              {user?.learns && user.learns.length > 0 ? (
                user.learns.map(l => <span key={l} className="skill-tag learn">{l}</span>)
              ) : (
                <span className="skill-tag learn" style={{ opacity: 0.6 }}>List goals in edit profile!</span>
              )}
            </div>
          </div>

          <div className="profile-strength-bar">
            <div className="strength-meta">
              <span>Profile Strength</span>
              <span>
                {(() => {
                  let strength = 20;
                  if (user?.title && user.title !== 'Student & Learner') strength += 15;
                  if (user?.bio) strength += 20;
                  if (user?.location) strength += 15;
                  if (user?.teaches?.length) strength += 15;
                  if (user?.learns?.length) strength += 15;
                  return strength;
                })()}%
              </span>
            </div>
            <div className="progress-track">
              <div 
                className="progress-fill" 
                style={{ 
                  width: `${(() => {
                    let strength = 20;
                    if (user?.title && user.title !== 'Student & Learner') strength += 15;
                    if (user?.bio) strength += 20;
                    if (user?.location) strength += 15;
                    if (user?.teaches?.length) strength += 15;
                    if (user?.learns?.length) strength += 15;
                    return strength;
                  })()}%` 
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Top Skills in Demand */}
        <div className="snapshot-card">
          <div className="snapshot-header">
            <h3>Top Skills in Demand</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="demand-item">
              <div className="demand-info">
                <div className="demand-icon">U</div>
                <span className="demand-name">UI/UX Design</span>
              </div>
              <span className="demand-pct">↗ 32%</span>
            </div>
            <div className="demand-item">
              <div className="demand-info">
                <div className="demand-icon">W</div>
                <span className="demand-name">Web Development</span>
              </div>
              <span className="demand-pct">↗ 28%</span>
            </div>
            <div className="demand-item">
              <div className="demand-info">
                <div className="demand-icon">P</div>
                <span className="demand-name">Python</span>
              </div>
              <span className="demand-pct">↗ 24%</span>
            </div>
            <div className="demand-item">
              <div className="demand-info">
                <div className="demand-icon">V</div>
                <span className="demand-name">Video Editing</span>
              </div>
              <span className="demand-pct">↗ 18%</span>
            </div>
            <div className="demand-item">
              <div className="demand-info">
                <div className="demand-icon">S</div>
                <span className="demand-name">Public Speaking</span>
              </div>
              <span className="demand-pct">↗ 15%</span>
            </div>
          </div>
          <button 
            className="btn-secondary" 
            style={{ width: '100%', marginTop: '16px' }}
            onClick={() => navigate('/browse')}
          >
            Explore More Skills
          </button>
        </div>

        {/* Host Promo */}
        <div className="host-promo">
          <h3>Host a Skill Session</h3>
          <p>Teach a short session or workshop with fellow students and earn reputation points!</p>
          <button className="host-btn" onClick={() => navigate('/browse')}>
            Create Session
          </button>
        </div>

      </div>

      {/* Request Modal */}
      <RequestModal 
        isOpen={!!requestModalUser}
        onClose={() => setRequestModalUser(null)}
        targetUser={requestModalUser}
        onSubmit={handleConnectSubmit}
      />

      {/* Schedule Modal */}
      <ScheduleModal 
        isOpen={!!scheduleModalUser}
        onClose={() => setScheduleModalUser(null)}
        targetUser={scheduleModalUser}
        onSubmit={handleScheduleSubmit}
      />

      {/* Feedback Modal */}
      <FeedbackModal 
        isOpen={!!feedbackModalSession}
        onClose={() => setFeedbackModalSession(null)}
        session={feedbackModalSession}
        onSubmit={handleFeedbackSubmit}
      />

      {/* Profile Detail Popout Modal */}
      <UserProfileModal 
        isOpen={!!selectedProfile}
        onClose={() => setSelectedProfile(null)}
        userId={selectedProfile?._id}
      />

    </div>
  );
};

export default Dashboard;
