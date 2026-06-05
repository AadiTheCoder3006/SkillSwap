import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Plus, X } from 'lucide-react';
import Logo from '../components/Logo';

const Onboarding = () => {
  const { user, updateProfile } = useApp();
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [mode, setMode] = useState('both');
  const [availability, setAvailability] = useState('Flexible');
  
  const [teachInput, setTeachInput] = useState('');
  const [learnInput, setLearnInput] = useState('');
  const [teaches, setTeaches] = useState([]);
  const [learns, setLearns] = useState([]);
  
  const navigate = useNavigate();

  const handleAddTeach = (e) => {
    e.preventDefault();
    if (teachInput.trim() && !teaches.includes(teachInput.trim())) {
      setTeaches([...teaches, teachInput.trim()]);
      setTeachInput('');
    }
  };

  const handleAddLearn = (e) => {
    e.preventDefault();
    if (learnInput.trim() && !learns.includes(learnInput.trim())) {
      setLearns([...learns, learnInput.trim()]);
      setLearnInput('');
    }
  };

  const handleRemoveTeach = (skill) => {
    setTeaches(teaches.filter(s => s !== skill));
  };

  const handleRemoveLearn = (skill) => {
    setLearns(learns.filter(s => s !== skill));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (teaches.length === 0 || learns.length === 0) {
      alert("Please list at least one skill you can teach and one skill you want to learn.");
      return;
    }

    const success = await updateProfile({
      title: title || 'Student & Learner',
      bio,
      location,
      teaches,
      learns,
      availability,
      mode
    });

    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="auth-page" style={{ padding: '40px 0' }}>
      <div className="auth-card" style={{ maxWidth: '520px' }}>
        <div className="auth-header" style={{ marginBottom: '24px' }}>
          <div className="logo-icon" style={{ margin: '0 auto 12px auto' }}>
            <Logo size={42} />
          </div>
          <h2>Complete Your Profile</h2>
          <p>Tell us what you can share and what you'd love to learn from fellow students.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Major / Academic Title</label>
            <input 
              type="text" 
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Computer Science Junior / UI/UX Design Student"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="bio">Short Bio</label>
            <textarea 
              id="bio"
              rows="3"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Passionate about frontend development. Love building responsive layouts. Willing to teach HTML/CSS/React in exchange for Design fundamentals!"
              required
            ></textarea>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="location">Campus Location</label>
              <input 
                type="text" 
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Delhi / Block B"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="availability">Availability</label>
              <select 
                id="availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              >
                <option value="Flexible">Flexible</option>
                <option value="Weekdays">Weekdays</option>
                <option value="Weekends">Weekends</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="mode">Preferred Swap Mode</label>
            <select 
              id="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="both">Online & Offline</option>
              <option value="online">Online Only</option>
              <option value="offline">Offline Only</option>
            </select>
          </div>

          {/* TEACH SKILLS INPUT */}
          <div className="form-group" style={{ marginBottom: '8px' }}>
            <label>Skills You Can TEACH</label>
            <div className="onboarding-tag-input">
              <input 
                type="text"
                value={teachInput}
                onChange={(e) => setTeachInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTeach(e)}
                placeholder="e.g. JavaScript, C++, Guitar, Public Speaking"
              />
              <button type="button" onClick={handleAddTeach} className="btn-secondary" style={{ padding: '12px' }}>
                <Plus size={18} />
              </button>
            </div>
            <div className="onboarding-tags-list">
              {teaches.map((skill, idx) => (
                <span key={idx} className="onboarding-tag-pill">
                  {skill}
                  <X size={12} className="onboarding-tag-remove" onClick={() => handleRemoveTeach(skill)} />
                </span>
              ))}
            </div>
          </div>

          {/* LEARN SKILLS INPUT */}
          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label>Skills You Want to LEARN</label>
            <div className="onboarding-tag-input">
              <input 
                type="text"
                value={learnInput}
                onChange={(e) => setLearnInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddLearn(e)}
                placeholder="e.g. Figma, React, Python, Cooking"
              />
              <button type="button" onClick={handleAddLearn} className="btn-secondary" style={{ padding: '12px' }}>
                <Plus size={18} />
              </button>
            </div>
            <div className="onboarding-tags-list">
              {learns.map((skill, idx) => (
                <span key={idx} className="onboarding-tag-pill" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                  {skill}
                  <X size={12} className="onboarding-tag-remove" onClick={() => handleRemoveLearn(skill)} />
                </span>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            Complete Profile
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
