import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Star, MapPin, Clock, Laptop } from 'lucide-react';
import Avatar from './Avatar';

const UserProfileModal = ({ isOpen, onClose, userId }) => {
  const { getUserProfile } = useApp();
  const [profileData, setProfileData] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && userId) {
      const loadProfile = async () => {
        setLoading(true);
        const data = await getUserProfile(userId);
        if (data) {
          setProfileData(data.user);
          setFeedbacks(data.feedbacks || []);
        }
        setLoading(false);
      };
      loadProfile();
    } else {
      setProfileData(null);
      setFeedbacks([]);
    }
  }, [isOpen, userId]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ padding: '24px' }}>
      <div className="modal-container" style={{ maxWidth: '900px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
        
        {/* Close Button */}
        <button 
          className="close-btn" 
          onClick={onClose}
          style={{ position: 'absolute', right: '20px', top: '20px', zIndex: 10 }}
        >
          <X size={24} />
        </button>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <h3 style={{ color: 'var(--text-muted)' }}>Retrieving peer details...</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Top Profile Summary Strip */}
            <div style={{ display: 'flex', gap: '24px', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginTop: '10px' }}>
              <Avatar 
                src={profileData?.avatar} 
                border={profileData?.avatarBorder} 
                size={80} 
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{profileData?.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.9rem' }}>{profileData?.title}</p>
                
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {profileData?.location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={14} />
                      {profileData?.location}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} />
                    Availability: {profileData?.availability}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Laptop size={14} />
                    Mode: {profileData?.mode === 'both' ? 'Online & Offline' : profileData?.mode}
                  </div>
                </div>
              </div>

              {/* RATING BLOCK */}
              <div style={{ display: 'flex', gap: '16px', borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '1.25rem', fontWeight: 800 }}>
                    <Star size={16} fill="var(--warning)" color="var(--warning)" />
                    {profileData?.rating?.toFixed(1) || '5.0'}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Rating Score</span>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, display: 'block' }}>{profileData?.reviewCount || 0}</span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Swap Reviews</span>
                </div>
              </div>
            </div>

            {/* Split layout (About Me vs Reviews list) */}
            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
              
              {/* Left Column: Skills / Bios */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="card" style={{ padding: '16px', border: '1px solid var(--border-color)', boxShadow: 'none', backgroundColor: 'var(--bg-app)' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>About Me</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {profileData?.bio || "No biography provided."}
                  </p>
                </div>

                <div className="card" style={{ padding: '16px', border: '1px solid var(--border-color)', boxShadow: 'none', backgroundColor: 'var(--bg-app)' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>Teaching Skills</h4>
                  <div className="skill-tags">
                    {profileData?.teaches?.map(s => (
                      <span key={s} className="skill-tag teach" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>{s}</span>
                    ))}
                  </div>
                </div>

                <div className="card" style={{ padding: '16px', border: '1px solid var(--border-color)', boxShadow: 'none', backgroundColor: 'var(--bg-app)' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>Learning Objectives</h4>
                  <div className="skill-tags">
                    {profileData?.learns?.map(s => (
                      <span key={s} className="skill-tag learn" style={{ fontSize: '0.75rem', padding: '4px 8px' }}>{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Reviews */}
              <div className="card" style={{ padding: '20px', border: '1px solid var(--border-color)', boxShadow: 'none', backgroundColor: 'var(--bg-app)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '12px' }}>
                  Peer Exchange Reviews ({feedbacks.length})
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '450px', overflowY: 'auto' }}>
                  {feedbacks.length === 0 ? (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '24px 0', textAlign: 'center' }}>
                      No reviews logged yet.
                    </p>
                  ) : (
                    feedbacks.map(fb => (
                      <div key={fb._id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Avatar 
                              src={fb.reviewer?.avatar} 
                              border={fb.reviewer?.avatarBorder || 'none'} 
                              size={24} 
                            />
                            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{fb.reviewer?.name}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.75rem', fontWeight: 600 }}>
                            <Star size={12} fill="var(--warning)" color="var(--warning)" />
                            {fb.rating}
                          </div>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>"{fb.comments}"</p>
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                          Reviewed on {new Date(fb.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default UserProfileModal;
