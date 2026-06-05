import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import { Send, User, MessageSquare } from 'lucide-react';
import Avatar from '../components/Avatar';

const Messages = () => {
  const { connections, fetchMessages, sendMessage, socket, user } = useApp();
  const location = useLocation();
  const messagesEndRef = useRef(null);

  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');

  // Extract accepted connections
  const matches = connections
    .filter(c => c.status === 'accepted')
    .map(c => c.partner);

  // Set active partner from navigation state (e.g. from ProfileCard click)
  useEffect(() => {
    if (location.state && location.state.activePartner) {
      setActivePartner(location.state.activePartner);
    } else if (matches.length > 0 && !activePartner) {
      setActivePartner(matches[0]);
    }
  }, [location.state, connections]);

  // Load message history when active partner changes
  const loadMessageHistory = async () => {
    if (activePartner) {
      const history = await fetchMessages(activePartner._id);
      setMessages(history);
      scrollToBottom();
    }
  };

  useEffect(() => {
    loadMessageHistory();
  }, [activePartner]);

  // Listen for socket message events
  useEffect(() => {
    if (socket) {
      const handleIncomingMessage = (newMsg) => {
        // If the message relates to our active chat, append it
        if (activePartner && (newMsg.sender === activePartner._id || newMsg.receiver === activePartner._id)) {
          setMessages(prev => [...prev, newMsg]);
        }
      };

      socket.on('message', handleIncomingMessage);

      return () => {
        socket.off('message', handleIncomingMessage);
      };
    }
  }, [socket, activePartner?._id]);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activePartner) return;

    const newMsg = await sendMessage(activePartner._id, inputText);
    if (newMsg) {
      setMessages(prev => [...prev, newMsg]);
      setInputText('');
      scrollToBottom();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Header />

      <div className="chat-container">
        
        {/* Left sidebar: matched contacts */}
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h4>Connections</h4>
          </div>
          
          <ul className="chat-connections-list">
            {matches.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '32px' }}>
                No active connections yet.
              </p>
            ) : (
              matches.map(partner => (
                <li 
                  key={partner._id}
                  className={`chat-partner-item ${activePartner?._id === partner._id ? 'active' : ''}`}
                  onClick={() => setActivePartner(partner)}
                >
                  <Avatar 
                    src={partner.avatar} 
                    border={partner.avatarBorder} 
                    size={40} 
                  />
                  <div className="chat-partner-info">
                    <h5>{partner.name}</h5>
                    <p>{partner.title || 'Student'}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Right main panel: chat room */}
        <div className="chat-main">
          {activePartner ? (
            <>
              {/* Header */}
              <div className="chat-main-header">
                <Avatar 
                  src={activePartner.avatar} 
                  border={activePartner.avatarBorder} 
                  size={36} 
                />
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{activePartner.name}</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activePartner.title}</p>
                </div>
              </div>

              {/* Chat bubbles list */}
              <div className="chat-messages-area">
                {messages.length === 0 ? (
                  <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <MessageSquare size={36} style={{ opacity: 0.3, marginBottom: '8px' }} />
                    <p>Start swapping skills by saying Hello!</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div 
                      key={msg._id} 
                      className={`chat-bubble ${msg.sender === user?._id ? 'sent' : 'received'}`}
                    >
                      {msg.text}
                      <span className="chat-bubble-time">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input section */}
              <form onSubmit={handleSend} className="chat-input-area">
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Send message to ${activePartner.name}...`}
                />
                <button type="submit" className="chat-send-btn">
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', padding: '48px' }}>
              <MessageSquare size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
              <h3>Your Conversations</h3>
              <p style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                Select a connected college peer from the list on the left to start coordinating your Skill Swap!
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Messages;
