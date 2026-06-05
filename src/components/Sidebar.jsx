import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Search, 
  User, 
  BookOpen, 
  Users, 
  MessageSquare, 
  Calendar, 
  Star, 
  Trophy, 
  Moon, 
  Sun, 
  LogOut, 
  Award 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Logo from './Logo';

const Sidebar = () => {
  const { user, logout, theme, toggleTheme, connections = [], notifications = [], sessions = [] } = useApp();
  const navigate = useNavigate();

  // Calculate profile strength percentage
  const calculateProfileStrength = () => {
    if (!user) return 0;
    let strength = 20; // base profile strength
    if (user.bio) strength += 20;
    if (user.avatar) strength += 15;
    if (user.location) strength += 15;
    if (user.teaches && user.teaches.length > 0) strength += 15;
    if (user.learns && user.learns.length > 0) strength += 15;
    return strength;
  };

  const strength = calculateProfileStrength();
  const pendingRequestsCount = connections.filter(c => c.status === 'pending' && c.receiver === user?._id).length;
  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Logo size={42} />
          </div>
          <div className="logo-text">
            <h1>SkillSwap</h1>
            <span>Teach · Learn · Grow</span>
          </div>
        </div>

        <nav>
          <ul className="sidebar-menu">
            <li className="menu-item">
              <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''} end>
                <span className="menu-item-left">
                  <Home size={18} />
                  Home
                </span>
              </NavLink>
            </li>
            
            <li className="menu-item">
              <NavLink to="/browse" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="menu-item-left">
                  <Search size={18} />
                  Browse Profiles
                </span>
              </NavLink>
            </li>

            <li className="menu-item">
              <NavLink to="/profile" className={({ isActive }) => isActive ? 'active' : ''} end>
                <span className="menu-item-left">
                  <User size={18} />
                  My Profile
                </span>
              </NavLink>
            </li>

            <li className="menu-item">
              <NavLink to="/sessions" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="menu-item-left">
                  <Calendar size={18} />
                  My Sessions
                </span>
                {sessions.filter(s => s.status === 'scheduled').length > 0 && (
                  <span className="badge">
                    {sessions.filter(s => s.status === 'scheduled').length}
                  </span>
                )}
              </NavLink>
            </li>

            <li className="menu-item">
              <NavLink to="/messages" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="menu-item-left">
                  <MessageSquare size={18} />
                  Messages
                </span>
                {pendingRequestsCount > 0 && (
                  <span className="badge">{pendingRequestsCount}</span>
                )}
              </NavLink>
            </li>

            <li className="menu-item">
              <NavLink to="/leaderboard" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="menu-item-left">
                  <Trophy size={18} />
                  Leaderboard
                </span>
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>

      <div className="sidebar-bottom">
        {strength < 100 && (
          <div className="sidebar-promo">
            <h4>Unlock more connections!</h4>
            <p>Complete your profile details to match 3x faster with peers.</p>
            <div className="profile-strength-bar">
              <div className="strength-meta">
                <span>Profile Strength</span>
                <span>{strength}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${strength}%` }}></div>
              </div>
            </div>
            <button 
              className="sidebar-promo-btn"
              onClick={() => navigate('/profile')}
            >
              Complete Profile
            </button>
          </div>
        )}

        <div className="theme-toggle" onClick={toggleTheme}>
          <span className="menu-item-left">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </span>
          <div className="toggle-switch"></div>
        </div>

        <div className="logout-btn" onClick={handleLogout}>
          <span className="menu-item-left">
            <LogOut size={18} />
            Logout
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
