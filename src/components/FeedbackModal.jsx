import React, { useState } from 'react';
import { X, Star } from 'lucide-react';

const FeedbackModal = ({ isOpen, onClose, session, onSubmit }) => {
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  if (!isOpen || !session) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      sessionId: session._id,
      rating,
      comments
    });
    // Reset states
    setRating(5);
    setComments('');
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h3>Leave Feedback for {session.partner?.name}</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px', textAlign: 'center' }}>
            How was your Skill Swap session on <strong>"{session.topic}"</strong>?
          </p>

          <div className="rating-stars-select">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`star-select-btn ${(hoverRating || rating) >= star ? 'active' : ''}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                <Star size={36} fill={(hoverRating || rating) >= star ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>

          <div className="form-group">
            <label htmlFor="comments">Review Comments</label>
            <textarea 
              id="comments" 
              rows="4" 
              value={comments} 
              onChange={(e) => setComments(e.target.value)}
              placeholder="Share what went well and what they taught you..."
              required
            ></textarea>
          </div>

          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Your feedback will be published on their profile and will affect their overall peer rating.
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Feedback
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackModal;
