import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import FeedbackModal from '../components/FeedbackModal';
import Avatar from '../components/Avatar';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Video, 
  MapPin, 
  ChevronRight, 
  CheckCircle,
  FileText
} from 'lucide-react';

const Calendar = () => {
  const { sessions, user, submitFeedback, updateSessionStatus } = useApp();
  const [activeTab, setActiveTab] = useState('scheduled');
  const [feedbackSession, setFeedbackSession] = useState(null);

  const filteredSessions = sessions.filter(s => s.status === activeTab);

  const handleFeedbackSubmit = async (feedbackData) => {
    await submitFeedback(feedbackData);
  };

  const formatDateTime = (dtStr) => {
    try {
      const dt = new Date(dtStr);
      return {
        date: dt.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }),
        time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
    } catch (e) {
      return { date: 'May 24, 2026', time: '4:00 PM' };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Header />

      <div style={{ maxWidth: '800px', margin: '24px auto 0 auto', width: '100%' }}>
        <div className="card">
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
            <div className="stat-icon purple" style={{ width: '48px', height: '48px' }}>
              <CalendarIcon size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>My Sessions Calendar</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Coordinated peer-learning schedules, locations, and historical feedback log.</p>
            </div>
          </div>

          {/* Subtabs */}
          <div className="pills-container" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '24px' }}>
            <button 
              className={`pill ${activeTab === 'scheduled' ? 'active' : ''}`}
              onClick={() => setActiveTab('scheduled')}
            >
              Scheduled Swaps
            </button>
            <button 
              className={`pill ${activeTab === 'completed' ? 'active' : ''}`}
              onClick={() => setActiveTab('completed')}
            >
              Completed Swaps
            </button>
            <button 
              className={`pill ${activeTab === 'cancelled' ? 'active' : ''}`}
              onClick={() => setActiveTab('cancelled')}
            >
              Cancelled Swaps
            </button>
          </div>

          {/* Sessions List */}
          {filteredSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
              <CalendarIcon size={48} style={{ opacity: 0.2, marginBottom: '12px' }} />
              <p style={{ fontSize: '0.9rem' }}>No {activeTab} sessions found.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredSessions.map(session => {
                const dt = formatDateTime(session.date);
                const isRequester = session.requester === user?._id;
                const feedbackDone = isRequester ? session.feedbackCompleted.requester : session.feedbackCompleted.provider;
                
                return (
                  <div 
                    key={session._id} 
                    className="card"
                    style={{ 
                      padding: '20px', 
                      border: '1px solid var(--border-color)', 
                      boxShadow: 'none',
                      backgroundColor: 'var(--bg-app)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{session.topic}</h4>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
                          <Avatar 
                            src={session.partner?.avatar} 
                            border={session.partner?.avatarBorder} 
                            size={24} 
                          />
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{session.partner?.name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({session.partner?.email})</span>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', fontWeight: 600, color: 'var(--text-main)' }}>
                          <CalendarIcon size={14} />
                          {dt.date}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                          <Clock size={14} />
                          {dt.time} ({session.duration} mins)
                        </div>
                      </div>
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      marginTop: '20px',
                      borderTop: '1px solid var(--border-color)',
                      paddingTop: '16px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                        {session.mode === 'online' ? <Video size={16} color="var(--primary)" /> : <MapPin size={16} color="var(--success)" />}
                        <span style={{ fontWeight: 500 }}>{session.mode === 'online' ? 'Online Video Call' : 'Offline Venue'}</span>
                        
                        {session.mode === 'online' && session.venueOrLink && (
                          <a 
                            href={session.venueOrLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ marginLeft: '8px', color: 'var(--primary)', textDecoration: 'underline' }}
                          >
                            Join Google Meet
                          </a>
                        )}
                        {session.mode === 'offline' && session.venueOrLink && (
                          <span style={{ color: 'var(--text-muted)' }}> - {session.venueOrLink}</span>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        {activeTab === 'scheduled' && (
                          <>
                            <button 
                              className="btn-connect accepted"
                              style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                              onClick={() => updateSessionStatus(session._id, 'completed')}
                            >
                              Mark Completed
                            </button>
                            <button 
                              className="btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                              onClick={() => updateSessionStatus(session._id, 'cancelled')}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {activeTab === 'completed' && (
                          feedbackDone ? (
                            <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <CheckCircle size={14} />
                              Feedback Submitted
                            </span>
                          ) : (
                            <button 
                              className="btn-connect"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', backgroundColor: 'var(--warning)', color: 'white' }}
                              onClick={() => setFeedbackSession(session)}
                            >
                              Submit Review
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      {/* Feedback Modal popup */}
      <FeedbackModal 
        isOpen={!!feedbackSession}
        onClose={() => setFeedbackSession(null)}
        session={feedbackSession}
        onSubmit={handleFeedbackSubmit}
      />
    </div>
  );
};

export default Calendar;
