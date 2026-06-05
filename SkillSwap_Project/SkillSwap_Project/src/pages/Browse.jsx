import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import ProfileCard from '../components/ProfileCard';
import RequestModal from '../components/RequestModal';
import ScheduleModal from '../components/ScheduleModal';
import { useApp } from '../context/AppContext';
import { SlidersHorizontal } from 'lucide-react';
import UserProfileModal from '../components/UserProfileModal';

const Browse = () => {
  const { searchUsers, sendConnectionRequest, scheduleSession } = useApp();
  const [profiles, setProfiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Skills');
  const [showFilters, setShowFilters] = useState(false);
  const [filterMode, setFilterMode] = useState('both');
  const [filterAvailability, setFilterAvailability] = useState('');
  const [filterMinRating, setFilterMinRating] = useState('');
  
  // Modals state
  const [requestModalUser, setRequestModalUser] = useState(null);
  const [scheduleModalUser, setScheduleModalUser] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);
  
  const navigate = useNavigate();

  const categories = ['All Skills', 'Programming', 'Design', 'Music', 'Business', 'Language', 'Photography', 'Marketing', 'Finance', 'Art'];

  const loadProfiles = async () => {
    const filters = {
      search: searchQuery,
      category: selectedCategory === 'All Skills' ? '' : selectedCategory,
      mode: filterMode,
      availability: filterAvailability,
      minRating: filterMinRating
    };
    const list = await searchUsers(filters);
    setProfiles(list);
  };

  useEffect(() => {
    loadProfiles();
  }, [searchQuery, selectedCategory, filterMode, filterAvailability, filterMinRating]);

  // Handle Search Input in Header
  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleConnectSubmit = async (receiverId, message) => {
    await sendConnectionRequest(receiverId, message);
  };

  const handleScheduleSubmit = async (sessionData) => {
    await scheduleSession(sessionData);
    navigate('/'); // Redirect to dashboard to see upcoming sessions
  };

  const handleChatNavigate = (partner) => {
    navigate('/messages', { state: { activePartner: partner } });
  };

  return (
    <div style={{ display: 'flex', width: '100%' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header onSearch={handleSearch} />

        <div className="section-header" style={{ marginTop: '16px' }}>
          <h3>Find the right match for you</h3>
          <button 
            className="filter-toggle-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
        </div>

        {/* Categories Carousel */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px', gap: '12px' }}>
          <div className="pills-container">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Drawer */}
        {showFilters && (
          <div className="filter-drawer">
            <div className="filter-group">
              <label>Preferred Mode</label>
              <select value={filterMode} onChange={(e) => setFilterMode(e.target.value)}>
                <option value="both">Online & Offline</option>
                <option value="online">Online Only</option>
                <option value="offline">Offline Only</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Availability</label>
              <select value={filterAvailability} onChange={(e) => setFilterAvailability(e.target.value)}>
                <option value="">Any Availability</option>
                <option value="flexible">Flexible</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekends">Weekends</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Minimum Peer Rating</label>
              <select value={filterMinRating} onChange={(e) => setFilterMinRating(e.target.value)}>
                <option value="">Any Rating</option>
                <option value="4.8">4.8+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
              </select>
            </div>
          </div>
        )}

        {/* Profiles Grid */}
        {profiles.length === 0 ? (
          <div className="card" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <h3>No matched peers found</h3>
            <p style={{ marginTop: '8px' }}>Try adjusting your search filters or categories to find peer learners.</p>
          </div>
        ) : (
          <div className="profiles-list">
            {profiles.map((profile) => (
              <ProfileCard 
                key={profile._id}
                profile={profile}
                onConnectClick={(p) => setRequestModalUser(p)}
                onScheduleClick={(p) => setScheduleModalUser(p)}
                onChatClick={(p) => handleChatNavigate(p)}
                onCardClick={(p) => setSelectedProfile(p)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Connection Modal */}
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

      {/* Profile Detail Popout Modal */}
      <UserProfileModal 
        isOpen={!!selectedProfile}
        onClose={() => setSelectedProfile(null)}
        userId={selectedProfile?._id}
      />
    </div>
  );
};

export default Browse;
