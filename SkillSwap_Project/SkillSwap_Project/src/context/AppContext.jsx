import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const AppContext = createContext();

const API_BASE_URL = 'http://localhost:5000/api';
const SOCKET_BASE_URL = 'http://localhost:5000';

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('skillswap_token') || '');
  const [theme, setTheme] = useState(localStorage.getItem('skillswap_theme') || 'light');
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);
  const [connections, setConnections] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [toast, setToast] = useState(null);

  // Show temporary toast message
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Toggle Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('skillswap_theme', nextTheme);
  };

  // Sync theme changes to document body
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [theme]);

  // Auth Header Builder
  const getHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // Fetch Logged In User
  const fetchUser = async (authToken) => {
    if (!authToken) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        // Token expired or invalid
        logout();
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, [token]);

  // WebSockets Connections and Hooks
  useEffect(() => {
    if (token && user) {
      const socketClient = io(SOCKET_BASE_URL);
      
      socketClient.on('connect', () => {
        socketClient.emit('authenticate', token);
      });

      socketClient.on('notification', (notif) => {
        setNotifications(prev => [notif, ...prev]);
        showToast(notif.message, 'info');
        // Refresh contexts
        fetchConnections();
        fetchSessions();
      });

      setSocket(socketClient);

      // Initial pulls
      fetchNotifications();
      fetchConnections();
      fetchSessions();

      return () => {
        socketClient.disconnect();
      };
    } else {
      setSocket(null);
      setNotifications([]);
      setConnections([]);
      setSessions([]);
    }
  }, [token, user?._id]);

  // Register
  const register = async (name, email, password) => {
    setAuthError('');
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Registration failed');
        return false;
      }
      setToken(data.token);
      localStorage.setItem('skillswap_token', data.token);
      setUser(data.user);
      showToast('Registration successful! Welcome to SkillSwap.', 'success');
      return true;
    } catch (err) {
      setAuthError('Connection server error. Please try again.');
      return false;
    }
  };

  // Login
  const login = async (email, password) => {
    setAuthError('');
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Login failed');
        return false;
      }
      setToken(data.token);
      localStorage.setItem('skillswap_token', data.token);
      setUser(data.user);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      return true;
    } catch (err) {
      setAuthError('Connection server error. Please try again.');
      return false;
    }
  };

  // Logout
  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('skillswap_token');
    showToast('Logged out successfully', 'info');
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/profile/update`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(profileData)
      });
      if (res.ok) {
        const updated = await res.json();
        setUser(updated);
        showToast('Profile updated successfully!', 'success');
        return true;
      } else {
        const errData = await res.json();
        showToast(errData.message || 'Update failed', 'error');
        return false;
      }
    } catch (err) {
      showToast('Server connection failed', 'error');
      return false;
    }
  };

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications`, { headers: getHeaders() });
      if (res.ok) {
        const list = await res.json();
        setNotifications(list);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark Read
  const markNotificationRead = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/read/${id}`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark All Read
  const markAllNotificationsRead = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        showToast('All notifications marked as read', 'success');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch connections
  const fetchConnections = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/connections/my-connections`, { headers: getHeaders() });
      if (res.ok) {
        const list = await res.json();
        setConnections(list);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Send request
  const sendConnectionRequest = async (receiverId, message) => {
    try {
      const res = await fetch(`${API_BASE_URL}/connections/request`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ receiverId, message })
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Connection request sent successfully!', 'success');
        fetchConnections();
        return true;
      } else {
        showToast(data.message || 'Failed to send request', 'error');
        return false;
      }
    } catch (err) {
      showToast('Server connection failed', 'error');
      return false;
    }
  };

  // Respond connection request
  const respondToConnection = async (requestId, action) => {
    try {
      const res = await fetch(`${API_BASE_URL}/connections/respond/${requestId}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`Request ${action}ed!`, 'success');
        fetchConnections();
        return true;
      } else {
        showToast(data.message || 'Failed to respond', 'error');
        return false;
      }
    } catch (err) {
      showToast('Server connection failed', 'error');
      return false;
    }
  };

  // Fetch Sessions
  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/sessions/my-sessions`, { headers: getHeaders() });
      if (res.ok) {
        const list = await res.json();
        setSessions(list);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Schedule Session
  const scheduleSession = async (sessionData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/sessions/schedule`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(sessionData)
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Session scheduled and Google Meet link generated!', 'success');
        fetchSessions();
        return true;
      } else {
        showToast(data.message || 'Failed to schedule session', 'error');
        return false;
      }
    } catch (err) {
      showToast('Server connection failed', 'error');
      return false;
    }
  };

  // Update Session Status
  const updateSessionStatus = async (sessionId, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/sessions/status/${sessionId}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast(`Session marked as ${status}`, 'success');
        fetchSessions();
        return true;
      } else {
        const err = await res.json();
        showToast(err.message || 'Failed to update session', 'error');
        return false;
      }
    } catch (err) {
      showToast('Server connection failed', 'error');
      return false;
    }
  };

  // Submit Feedback
  const submitFeedback = async (feedbackData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/feedback/submit`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(feedbackData)
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Thank you! Feedback submitted.', 'success');
        fetchSessions();
        fetchUser(token); // Update rating
        return true;
      } else {
        showToast(data.message || 'Failed to submit feedback', 'error');
        return false;
      }
    } catch (err) {
      showToast('Server connection failed', 'error');
      return false;
    }
  };

  // Search/Filter Users
  const searchUsers = async (filters = {}) => {
    try {
      const queryParams = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) queryParams.append(key, filters[key]);
      });
      const res = await fetch(`${API_BASE_URL}/users?${queryParams.toString()}`, {
        headers: getHeaders()
      });
      if (res.ok) {
        return await res.json();
      }
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // Get single user profile detail
  const getUserProfile = async (userId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
        headers: getHeaders()
      });
      if (res.ok) {
        return await res.json();
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Fetch Message History
  const fetchMessages = async (userId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/messages/chat/${userId}`, {
        headers: getHeaders()
      });
      if (res.ok) {
        return await res.json();
      }
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // Send Message
  const sendMessage = async (receiverId, text) => {
    try {
      const res = await fetch(`${API_BASE_URL}/messages/send`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ receiverId, text })
      });
      if (res.ok) {
        return await res.json();
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Get Google Auth URL
  const getGoogleAuthUrl = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/google/auth-url`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return data.url;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Handle Google OAuth Callback Code
  const connectGoogleCalendar = async (code) => {
    try {
      const res = await fetch(`${API_BASE_URL}/google/callback`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ code })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message, 'success');
        fetchUser(token);
        return true;
      } else {
        showToast(data.message || 'Google Calendar connection failed', 'error');
        return false;
      }
    } catch (err) {
      showToast('Server connection failed', 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      token,
      theme,
      notifications,
      socket,
      connections,
      sessions,
      loading,
      authError,
      toast,
      showToast,
      toggleTheme,
      register,
      login,
      logout,
      updateProfile,
      fetchNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      sendConnectionRequest,
      respondToConnection,
      scheduleSession,
      updateSessionStatus,
      submitFeedback,
      searchUsers,
      getUserProfile,
      fetchMessages,
      sendMessage,
      getGoogleAuthUrl,
      connectGoogleCalendar
    }}>
      {children}
      {toast && (
        <div className={`global-toast toast-${toast.type}`}>
          <div className="toast-content">{toast.message}</div>
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
