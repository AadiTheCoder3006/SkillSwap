import React, { useState } from 'react';
import { X } from 'lucide-react';

const RequestModal = ({ isOpen, onClose, targetUser, onSubmit }) => {
  const [message, setMessage] = useState("Hey! I saw your profile and would love to swap skills. I can teach you what I know, and I'd love to learn from you!");

  if (!isOpen || !targetUser) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(targetUser._id, message);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h3>Connect with {targetUser.name}</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="message">Introductory Message</label>
            <textarea 
              id="message" 
              rows="4" 
              value={message} 
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell them why you want to connect and what skills you want to trade..."
              required
            ></textarea>
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Sending a request allows you to schedule sessions and chat in real-time once accepted.
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Send Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestModal;
