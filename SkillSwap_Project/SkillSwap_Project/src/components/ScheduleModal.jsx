import React, { useState } from 'react';
import { X } from 'lucide-react';

const ScheduleModal = ({ isOpen, onClose, targetUser, onSubmit }) => {
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState(60);
  const [mode, setMode] = useState('online');
  const [venueOrLink, setVenueOrLink] = useState('');

  if (!isOpen || !targetUser) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      partnerId: targetUser._id,
      topic,
      date,
      duration: parseInt(duration),
      mode,
      venueOrLink
    });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h3>Schedule Swap with {targetUser.name}</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="topic">Topic of Discussion</label>
            <input 
              type="text" 
              id="topic" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Intro to Figma / React State Management"
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="date">Date & Time</label>
            <input 
              type="datetime-local" 
              id="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="duration">Duration (Minutes)</label>
              <select 
                id="duration" 
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                <option value={30}>30 mins</option>
                <option value={60}>1 hour</option>
                <option value={90}>1.5 hours</option>
                <option value={120}>2 hours</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="mode">Session Mode</label>
              <select 
                id="mode" 
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="online">Online Meeting</option>
                <option value="offline">Offline Venue</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location">
              {mode === 'online' ? 'Video Meeting Link (Optional)' : 'Offline Venue Location'}
            </label>
            <input 
              type="text" 
              id="location" 
              value={venueOrLink}
              onChange={(e) => setVenueOrLink(e.target.value)}
              placeholder={mode === 'online' ? 'Leave empty to auto-generate a Google Meet link' : 'e.g. College Library, Room 302'}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Schedule Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleModal;
