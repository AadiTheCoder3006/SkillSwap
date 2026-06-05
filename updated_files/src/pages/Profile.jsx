import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import { Star, MapPin, Calendar, Clock, Laptop, UserCheck, Plus, X, CalendarCheck } from 'lucide-react';

const PRESET_AVATARS = [
  'Aarav', 'Ananya', 'Rohan', 'Meera',
  'Kabir', 'Priya', 'Neha', 'Rahul',
  'Amit', 'Sanjay', 'Divya', 'Karan'
].map(seed => `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}`);

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateProfile, getUserProfile, getGoogleAuthUrl, showToast } = useApp();

  const isOwnProfile = !id || id === user?._id;

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  
  // Edit states for own profile
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [mode, setMode] = useState('both');
  const [availability, setAvailability] = useState('Flexible');
  const [teaches, setTeaches] = useState([]);
  const [learns, setLearns] = useState([]);
  const [teachInput, setTeachInput] = useState('');
  const [learnInput, setLearnInput] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarBorder, setAvatarBorder] = useState('none');

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBorderUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarBorder(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const loadProfile = async () => {
    setLoading(true);
    if (isOwnProfile) {
      if (user) {
        // Fetch fresh details from the server to avoid state sync lag
        const data = await getUserProfile(user._id);
        if (data && data.user) {
          const u = data.user;
          setProfileData(u);
          setName(u.name || '');
          setTitle(u.title || '');
          setBio(u.bio || '');
          setLocation(u.location || '');
          setMode(u.mode || 'both');
          setAvailability(u.availability || 'Flexible');
          setTeaches(u.teaches || []);
          setLearns(u.learns || []);
          setAvatar(u.avatar || '');
          setAvatarBorder(u.avatarBorder || 'none');
          setFeedbacks(data.feedbacks || []);
        } else {
          setProfileData(user);
          setName(user.name || '');
          setTitle(user.title || '');
          setBio(user.bio || '');
          setLocation(user.location || '');
          setMode(user.mode || 'both');
          setAvailability(user.availability || 'Flexible');
          setTeaches(user.teaches || []);
          setLearns(user.learns || []);
          setAvatar(user.avatar || '');
          setAvatarBorder(user.avatarBorder || 'none');
        }
      }
    } else {
      const data = await getUserProfile(id);
      if (data) {
        setProfileData(data.user);
        setFeedbacks(data.feedbacks || []);
      } else {
        showToast('User profile not found', 'error');
        navigate('/');
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProfile();
  }, [id, user?._id]);

  // Google OAuth Auth trigger
  const handleGoogleConnect = async () => {
    const url = await getGoogleAuthUrl();
    if (url) {
      window.location.href = url;
    } else {
      showToast('Failed to retrieve Google Auth URL', 'error');
    }
  };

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

  const handleSave = async (e) => {
    e.preventDefault();
    const success = await updateProfile({
      title,
      bio,
      location,
      teaches,
      learns,
      availability,
      mode,
      avatar,
      avatarBorder
    });
    if (success) {
      setIsEditing(false);
      loadProfile();
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '48px' }}>
        <h3>Loading Profile Details...</h3>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Header />

      <div style={{ maxWidth: '900px', margin: '24px auto 0 auto', width: '100%' }}>
        
        {/* Profile Card Header Info */}
        <div className="card" style={{ display: 'flex', gap: '32px', marginBottom: '24px', position: 'relative' }}>
          
          <Avatar 
            src={profileData?.avatar} 
            border={profileData?.avatarBorder} 
            size={100} 
          />

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{profileData?.name}</h2>
                <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{profileData?.title}</p>
              </div>

              {isOwnProfile && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="btn-secondary"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                  </button>

                  <button 
                    className="btn-connect"
                    style={{ backgroundColor: profileData?.googleConnected ? 'var(--success)' : 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}
                    onClick={handleGoogleConnect}
                  >
                    <CalendarCheck size={16} />
                    {profileData?.googleConnected ? 'Google Integrated' : 'Connect Google'}
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '20px', marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {profileData?.location && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={16} />
                  {profileData?.location}
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={16} />
                Availability: {profileData?.availability}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Laptop size={16} />
                Mode: {profileData?.mode === 'both' ? 'Online & Offline' : profileData?.mode}
              </div>
            </div>

            {/* Rating info strip */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '1.25rem', fontWeight: 800 }}>
                  <Star size={18} fill="var(--warning)" color="var(--warning)" />
                  {profileData?.rating?.toFixed(1) || '5.0'}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Rating Score</span>
              </div>
              <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border-color)', paddingLeft: '16px' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>{profileData?.reviewCount || 0}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Swap Reviews</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        {isOwnProfile && isEditing ? (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px' }}>Update Profile Details</h3>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Major / Academic Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Mechanical Engineering Student"
                  required
                />
              </div>

              <div className="form-group">
                <label>Short Bio</label>
                <textarea 
                  rows="3" 
                  value={bio} 
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell peers what you love to do..."
                  required
                ></textarea>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Campus Location</label>
                  <input 
                    type="text" 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Block C / Hostel"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Availability</label>
                  <select value={availability} onChange={(e) => setAvailability(e.target.value)}>
                    <option value="Flexible">Flexible</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Preferred Mode</label>
                <select value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="both">Online & Offline</option>
                  <option value="online">Online Only</option>
                  <option value="offline">Offline Only</option>
                </select>
              </div>

              {/* Skills Teach editing */}
              <div className="form-group">
                <label>Skills You Can Teach</label>
                <div className="onboarding-tag-input">
                  <input 
                    type="text" 
                    value={teachInput}
                    onChange={(e) => setTeachInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTeach(e)}
                    placeholder="Add a teaching skill..."
                  />
                  <button type="button" onClick={handleAddTeach} className="btn-secondary">
                    Add
                  </button>
                </div>
                <div className="onboarding-tags-list">
                  {teaches.map(skill => (
                    <span key={skill} className="onboarding-tag-pill">
                      {skill}
                      <X size={12} className="onboarding-tag-remove" onClick={() => handleRemoveTeach(skill)} />
                    </span>
                  ))}
                </div>
              </div>

              {/* Skills Learn editing */}
              <div className="form-group">
                <label>Skills You Want to Learn</label>
                <div className="onboarding-tag-input">
                  <input 
                    type="text" 
                    value={learnInput}
                    onChange={(e) => setLearnInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddLearn(e)}
                    placeholder="Add a learning goal..."
                  />
                  <button type="button" onClick={handleAddLearn} className="btn-secondary">
                    Add
                  </button>
                </div>
                <div className="onboarding-tags-list">
                  {learns.map(skill => (
                    <span key={skill} className="onboarding-tag-pill" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                      {skill}
                      <X size={12} className="onboarding-tag-remove" onClick={() => handleRemoveLearn(skill)} />
                    </span>
                  ))}
                </div>
              </div>

              {/* Avatar and Border Customization */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '20px', marginBottom: '20px' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}>Customize Avatar & Animated Border</h4>
                
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '8px', display: 'block' }}>Choose Avatar</label>
                  <div className="avatar-select-grid">
                    {PRESET_AVATARS.map((url, idx) => (
                      <div 
                        key={idx} 
                        className={`avatar-option-card ${avatar === url ? 'selected' : ''}`}
                        onClick={() => setAvatar(url)}
                      >
                        <img src={url} alt="Preset avatar" style={{ width: '85%', height: '85%', borderRadius: '50%' }} />
                      </div>
                    ))}
                    
                    {avatar && !PRESET_AVATARS.includes(avatar) && (
                      <div className="avatar-option-card selected">
                        <img src={avatar} alt="Custom avatar" style={{ width: '85%', height: '85%', borderRadius: '50%' }} />
                      </div>
                    )}

                    <label className="avatar-option-card upload-btn">
                      <Plus size={20} />
                      <span>Upload</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleAvatarUpload} 
                        style={{ display: 'none' }} 
                      />
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '8px', display: 'block' }}>Choose Profile Border</label>
                  <div className="border-select-grid">
                    <div 
                      className={`border-option-card ${avatarBorder === 'none' ? 'selected' : ''}`}
                      onClick={() => setAvatarBorder('none')}
                    >
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px dashed var(--border-color)' }}></div>
                      <span>None</span>
                    </div>

                    <div 
                      className={`border-option-card ${avatarBorder === 'purple-flame' ? 'selected' : ''}`}
                      onClick={() => setAvatarBorder('purple-flame')}
                    >
                      <div className="avatar-wrapper border-purple-flame" style={{ width: '40px', height: '40px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-card)', zIndex: 2 }}></div>
                      </div>
                      <span>Purple Flame</span>
                    </div>

                    <div 
                      className={`border-option-card ${avatarBorder === 'neon-glow' ? 'selected' : ''}`}
                      onClick={() => setAvatarBorder('neon-glow')}
                    >
                      <div className="avatar-wrapper border-neon-glow" style={{ width: '40px', height: '40px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-card)', zIndex: 2 }}></div>
                      </div>
                      <span>Neon Glow</span>
                    </div>

                    <div 
                      className={`border-option-card ${avatarBorder === 'golden-aura' ? 'selected' : ''}`}
                      onClick={() => setAvatarBorder('golden-aura')}
                    >
                      <div className="avatar-wrapper border-golden-aura" style={{ width: '40px', height: '40px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-card)', zIndex: 2 }}></div>
                      </div>
                      <span>Golden Aura</span>
                    </div>

                    <div 
                      className={`border-option-card ${avatarBorder === 'rainbow-shift' ? 'selected' : ''}`}
                      onClick={() => setAvatarBorder('rainbow-shift')}
                    >
                      <div className="avatar-wrapper border-rainbow-shift" style={{ width: '40px', height: '40px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-card)', zIndex: 2 }}></div>
                      </div>
                      <span>Rainbow Shift</span>
                    </div>

                    {avatarBorder && avatarBorder !== 'none' && !['purple-flame', 'neon-glow', 'golden-aura', 'rainbow-shift'].includes(avatarBorder) && (
                      <div className="border-option-card selected">
                        <div className="avatar-wrapper" style={{ width: '40px', height: '40px', position: 'relative' }}>
                          <div className="avatar-custom-border-overlay" style={{ backgroundImage: `url(${avatarBorder})` }}></div>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-card)', zIndex: 2 }}></div>
                        </div>
                        <span>Custom Border</span>
                      </div>
                    )}

                    <label className="border-option-card" style={{ borderStyle: 'dashed', cursor: 'pointer' }}>
                      <Plus size={16} />
                      <span>Upload Frame</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleBorderUpload} 
                        style={{ display: 'none' }} 
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', marginBottom: '24px' }}>
            
            {/* Bio and skill panels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="card">
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px' }}>About Me</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{profileData?.bio || "No biography provided yet."}</p>
              </div>

              <div className="card">
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px' }}>Teaching Skills</h4>
                <div className="skill-tags">
                  {profileData?.teaches?.map(s => (
                    <span key={s} className="skill-tag teach" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>{s}</span>
                  ))}
                </div>
              </div>

              <div className="card">
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px' }}>Learning Objectives</h4>
                <div className="skill-tags">
                  {profileData?.learns?.map(s => (
                    <span key={s} className="skill-tag learn" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>{s}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Public Review Feedback cards list */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                Peer Exchange Reviews ({feedbacks.length})
              </h4>

              {feedbacks.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '24px 0', textAlign: 'center' }}>
                  No peer feedback received yet. Complete session swaps to accumulate reviews!
                </p>
              ) : (
                feedbacks.map(fb => (
                  <div key={fb._id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Avatar 
                          src={fb.reviewer?.avatar} 
                          border={fb.reviewer?.avatarBorder || 'none'} 
                          size={28} 
                        />
                        <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{fb.reviewer?.name}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 600 }}>
                        <Star size={12} fill="var(--warning)" color="var(--warning)" />
                        {fb.rating}
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>"{fb.comments}"</p>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                      Reviewed on {new Date(fb.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
