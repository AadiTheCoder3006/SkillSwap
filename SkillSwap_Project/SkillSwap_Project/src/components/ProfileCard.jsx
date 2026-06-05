import React from 'react';
import { Star, MapPin, MessageSquare, Calendar, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';

const ProfileCard = ({ profile, onConnectClick, onScheduleClick, onChatClick, onCardClick }) => {
  const { user, connections, respondToConnection } = useApp();

  // Find if there is a relationship between current user and this profile user
  const connection = connections.find(c => 
    (c.sender === user?._id && c.receiver === profile._id) || 
    (c.sender === profile._id && c.receiver === user?._id)
  );

  const renderActionButton = () => {
    if (!connection) {
      return (
        <button 
          className="btn-connect" 
          onClick={(e) => {
            e.stopPropagation(); // Avoid triggering card modal click
            onConnectClick(profile);
          }}
        >
          Connect
        </button>
      );
    }

    if (connection.status === 'pending') {
      if (connection.sender === user?._id) {
        return (
          <button className="btn-connect pending" disabled>
            Pending
          </button>
        );
      } else {
        // Current user received the request - display Accept / Decline button options
        return (
          <div style={{ display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
            <button 
              className="btn-connect accepted" 
              style={{ padding: '6px 10px' }}
              onClick={() => respondToConnection(connection._id, 'accept')}
            >
              <Check size={14} />
            </button>
            <button 
              className="btn-connect declined" 
              style={{ padding: '6px 10px' }}
              onClick={() => respondToConnection(connection._id, 'decline')}
            >
              <X size={14} />
            </button>
          </div>
        );
      }
    }

    if (connection.status === 'accepted') {
      return (
        <div style={{ display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
          <button 
            className="btn-connect" 
            style={{ padding: '8px 10px', backgroundColor: '#3b82f6' }}
            onClick={() => onChatClick(profile)}
            title="Chat message"
          >
            <MessageSquare size={14} />
          </button>
          <button 
            className="btn-connect" 
            style={{ padding: '8px 10px', backgroundColor: 'var(--primary)' }}
            onClick={() => onScheduleClick(profile)}
            title="Schedule Swap"
          >
            <Calendar size={14} />
          </button>
        </div>
      );
    }

    if (connection.status === 'declined') {
      return (
        <button className="btn-connect declined" disabled>
          Declined
        </button>
      );
    }

    return null;
  };

  return (
    <div className="profile-card">
      <div onClick={() => onCardClick && onCardClick(profile)} style={{ cursor: 'pointer' }}>
        <span className={`status-badge ${profile.mode === 'online' ? 'teaches' : 'away'}`}>
          {profile.mode === 'both' ? 'Online/Offline' : profile.mode}
        </span>

        <div className="profile-card-header">
          <Avatar 
            src={profile.avatar} 
            border={profile.avatarBorder} 
            size={60} 
            className="profile-card-avatar" 
          />
          <div className="profile-card-meta">
            <h4>{profile.name}</h4>
            <p>{profile.title || "Learner"}</p>
          </div>
        </div>

        <div className="skill-section">
          <div className="skill-section-title">Teaches</div>
          <div className="skill-tags">
            {profile.teaches && profile.teaches.length > 0 ? (
              profile.teaches.slice(0, 3).map((tag, idx) => (
                <span key={idx} className="skill-tag teach">{tag}</span>
              ))
            ) : (
              <span className="skill-tag teach" style={{ opacity: 0.6 }}>No skills listed</span>
            )}
          </div>
        </div>

        <div className="skill-section">
          <div className="skill-section-title">Wants to Learn</div>
          <div className="skill-tags">
            {profile.learns && profile.learns.length > 0 ? (
              profile.learns.slice(0, 3).map((tag, idx) => (
                <span key={idx} className="skill-tag learn">{tag}</span>
              ))
            ) : (
              <span className="skill-tag learn" style={{ opacity: 0.6 }}>No skills listed</span>
            )}
          </div>
        </div>
      </div>

      <div className="profile-card-footer">
        <div className="rating-info">
          <Star size={14} />
          {profile.rating?.toFixed(1) || "5.0"}
          <span>({profile.reviewCount || 0})</span>
        </div>

        {profile.location && (
          <div className="location-info">
            <MapPin size={12} />
            {profile.location}
          </div>
        )}

        {renderActionButton()}
      </div>
    </div>
  );
};

export default ProfileCard;
