import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, MessageSquare, Search, User as UserIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';

const Header = ({ searchPlaceholder = "Search skills, users or interests...", onSearch }) => {
  const { user, notifications, markAllNotificationsRead } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const navigate = useNavigate();

  const unreadNotifications = notifications.filter(n => !n.read);

  const handleSearchChange = (e) => {
    setSearchVal(e.target.value);
    if (onSearch) {
      onSearch(e.target.value);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/browse?search=${encodeURIComponent(searchVal)}`);
  };

  const handleNotificationClick = (n) => {
    setShowNotifications(false);
    navigate('/'); // Refresh dashboard
  };

  return (
    <header className="header">
      <form className="search-bar" onSubmit={handleSearchSubmit}>
        <Search className="search-bar-icon" size={20} />
        <input 
          type="text" 
          placeholder={searchPlaceholder}
          value={searchVal}
          onChange={handleSearchChange}
        />
      </form>

      <div className="header-actions">
        <button className="icon-btn" onClick={() => navigate('/messages')}>
          <MessageSquare size={20} />
        </button>

        <div style={{ position: 'relative' }}>
          <button 
            className="icon-btn" 
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (unreadNotifications.length > 0 && !showNotifications) {
                // mark as read when opened
                markAllNotificationsRead();
              }
            }}
          >
            <Bell size={20} />
            {unreadNotifications.length > 0 && <span className="icon-btn-dot"></span>}
          </button>

          {showNotifications && (
            <div className="card" style={{ 
              position: 'absolute', 
              right: 0, 
              top: '50px', 
              width: '320px', 
              zIndex: 100, 
              padding: '16px',
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700 }}>Notifications</h4>
                <button 
                  onClick={markAllNotificationsRead}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Mark all read
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {notifications.length === 0 ? (
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>No notifications yet</p>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n._id} 
                      onClick={() => handleNotificationClick(n)}
                      style={{ 
                        fontSize: '0.75rem', 
                        padding: '8px', 
                        borderRadius: 'var(--radius-sm)', 
                        backgroundColor: n.read ? 'transparent' : 'var(--primary-light)',
                        cursor: 'pointer',
                        borderBottom: '1px solid var(--border-color)'
                      }}
                    >
                      <p style={{ fontWeight: n.read ? 400 : 600, marginBottom: '2px' }}>{n.message}</p>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="user-profile-menu" onClick={() => navigate('/profile')}>
          <Avatar 
            src={user?.avatar} 
            border={user?.avatarBorder} 
            size={36} 
            className="user-avatar" 
          />
          <span className="user-info-name">{user?.name || "Aarav Mehta"}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
