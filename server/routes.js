import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { google } from 'googleapis';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'skillswap-super-secret-key-12345';

// Helper: JWT authenticate middleware
export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ message: 'Access token missing' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await db.users.findById(decoded.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// WebSocket trigger helper
const sendRealTimeNotification = (req, userId, notification) => {
  const io = req.app.get('socketio');
  if (io) {
    io.to(userId).emit('notification', notification);
  }
};

// --- AUTHENTICATION ROUTES ---

// Register
router.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  // Validate college email
  const isCollegeEmail = email.endsWith('.edu') || email.includes('@college.') || email.includes('.ac.');
  if (!isCollegeEmail) {
    return res.status(400).json({ message: 'Registration requires a valid college email address (ending in .edu or college domain)' });
  }

  try {
    const existingUser = await db.users.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await db.users.create({
      name,
      email,
      password: hashedPassword,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      avatarBorder: 'none',
      bio: '',
      title: 'Student & Learner',
      location: '',
      teaches: [],
      learns: [],
      availability: 'Flexible',
      mode: 'both',
      rating: 5.0,
      reviewCount: 0
    });

    const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { _id: newUser._id, name: newUser.name, email: newUser.email, avatar: newUser.avatar } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await db.users.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    // Clean password
    const userClean = { ...user };
    delete userClean.password;

    res.json({ token, user: userClean });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Me / Get Current User
router.get('/auth/me', authenticateToken, async (req, res) => {
  const userClean = { ...req.user };
  delete userClean.password;
  res.json(userClean);
});


// --- USER PROFILE & DISCOVERY ROUTES ---

// Update Profile (used in onboarding and edit profile)
router.post('/users/profile/update', authenticateToken, async (req, res) => {
  const { title, bio, location, teaches, learns, availability, mode, avatar, avatarBorder } = req.body;

  try {
    const updatedUser = await db.users.findByIdAndUpdate(req.user._id, {
      title: title || req.user.title,
      bio: bio !== undefined ? bio : req.user.bio,
      location: location !== undefined ? location : req.user.location,
      teaches: teaches !== undefined ? teaches : req.user.teaches,
      learns: learns !== undefined ? learns : req.user.learns,
      availability: availability || req.user.availability,
      mode: mode || req.user.mode,
      avatar: avatar || req.user.avatar,
      avatarBorder: avatarBorder !== undefined ? avatarBorder : req.user.avatarBorder
    });

    const userClean = { ...updatedUser };
    delete userClean.password;

    res.json(userClean);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// Browse / Find Peers
router.get('/users', authenticateToken, async (req, res) => {
  const { search, category, mode, availability, minRating } = req.query;

  try {
    const allUsers = await db.users.find();
    
    // Filter out current user and do search logic
    let filteredUsers = allUsers.filter(u => u._id.toString() !== req.user._id.toString());

    if (search) {
      const q = search.toLowerCase();
      filteredUsers = filteredUsers.filter(u => 
        u.name.toLowerCase().includes(q) ||
        u.bio.toLowerCase().includes(q) ||
        u.teaches.some(t => t.toLowerCase().includes(q)) ||
        u.learns.some(l => l.toLowerCase().includes(q))
      );
    }

    if (category) {
      const q = category.toLowerCase();
      filteredUsers = filteredUsers.filter(u => 
        u.teaches.some(t => t.toLowerCase().includes(q)) ||
        u.learns.some(l => l.toLowerCase().includes(q))
      );
    }

    if (mode && mode !== 'both') {
      filteredUsers = filteredUsers.filter(u => u.mode === mode || u.mode === 'both');
    }

    if (availability) {
      filteredUsers = filteredUsers.filter(u => u.availability.toLowerCase() === availability.toLowerCase());
    }

    if (minRating) {
      const minVal = parseFloat(minRating);
      filteredUsers = filteredUsers.filter(u => u.rating >= minVal);
    }

    // Clean up passwords before sending
    const cleanedUsers = filteredUsers.map(u => {
      const uc = { ...u };
      delete uc.password;
      return uc;
    });

    res.json(cleanedUsers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// View Public Profile Detail with Feedbacks
router.get('/users/:id', authenticateToken, async (req, res) => {
  try {
    const targetUser = await db.users.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    // Fetch public feedback for this user
    const feedbacks = await db.feedbacks.find({ reviewee: req.params.id });
    
    // Enrich feedbacks with reviewer information
    const enrichedFeedbacks = [];
    for (let fb of feedbacks) {
      const reviewer = await db.users.findById(fb.reviewer);
      enrichedFeedbacks.push({
        ...fb,
        reviewer: reviewer ? { _id: reviewer._id, name: reviewer.name, avatar: reviewer.avatar } : { name: 'Unknown' }
      });
    }

    const userClean = { ...targetUser };
    delete userClean.password;

    res.json({
      user: userClean,
      feedbacks: enrichedFeedbacks
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error retrieving user profile' });
  }
});


// --- CONNECTION FLOW ROUTES ---

// Send Connection Request
router.post('/connections/request', authenticateToken, async (req, res) => {
  const { receiverId, message } = req.body;

  if (!receiverId) return res.status(400).json({ message: 'Receiver ID is required' });
  if (receiverId === req.user._id.toString()) return res.status(400).json({ message: 'Cannot connect with yourself' });

  try {
    // Check if there is already a pending or accepted connection
    const existing = await db.connectionRequests.findOne({
      $or: [
        { sender: req.user._id, receiver: receiverId },
        { sender: receiverId, receiver: req.user._id }
      ]
    });

    if (existing) {
      return res.status(400).json({ 
        message: `A connection request is already ${existing.status}`, 
        status: existing.status 
      });
    }

    const newRequest = await db.connectionRequests.create({
      sender: req.user._id,
      receiver: receiverId,
      message: message || "Hey! I'd love to swap skills with you.",
      status: 'pending'
    });

    // Create Notification for receiver
    const notification = await db.notifications.create({
      user: receiverId,
      message: `${req.user.name} sent you a connection request.`,
      type: 'request'
    });

    sendRealTimeNotification(req, receiverId, notification);

    res.status(201).json(newRequest);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating request' });
  }
});

// Respond to Connection Request (Accept/Decline)
router.post('/connections/respond/:requestId', authenticateToken, async (req, res) => {
  const { action } = req.body; // 'accept' or 'decline'

  if (!['accept', 'decline'].includes(action)) {
    return res.status(400).json({ message: 'Invalid action. Must be accept or decline.' });
  }

  try {
    const request = await db.connectionRequests.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    // Validate that receiver is the current user
    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to respond to this request' });
    }

    const newStatus = action === 'accept' ? 'accepted' : 'declined';
    const updatedRequest = await db.connectionRequests.findByIdAndUpdate(request._id, { status: newStatus });

    // Create notification for sender
    const senderNotifyMessage = action === 'accept' 
      ? `${req.user.name} accepted your connection request!` 
      : `${req.user.name} declined your connection request.`;

    const notification = await db.notifications.create({
      user: request.sender,
      message: senderNotifyMessage,
      type: action === 'accept' ? 'accepted' : 'declined'
    });

    sendRealTimeNotification(req, request.sender, notification);

    res.json({ message: `Request ${action}ed successfully`, request: updatedRequest });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating connection request' });
  }
});

// List Connections (all matched connections or pending)
router.get('/connections/my-connections', authenticateToken, async (req, res) => {
  try {
    const list = await db.connectionRequests.find();
    
    // Filters requests involving current user
    const filtered = list.filter(r => 
      r.sender.toString() === req.user._id.toString() || 
      r.receiver.toString() === req.user._id.toString()
    );

    const enriched = [];
    for (let reqObj of filtered) {
      const partnerId = reqObj.sender.toString() === req.user._id.toString() ? reqObj.receiver : reqObj.sender;
      const partner = await db.users.findById(partnerId);
      if (partner) {
        const partnerClean = { ...partner };
        delete partnerClean.password;
        enriched.push({
          ...reqObj,
          partner: partnerClean
        });
      }
    }

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch connections' });
  }
});


// --- SCHEDULING ROUTES ---

// Schedule a Session
router.post('/sessions/schedule', authenticateToken, async (req, res) => {
  const { partnerId, topic, date, duration, mode, venueOrLink } = req.body;

  if (!partnerId || !topic || !date) {
    return res.status(400).json({ message: 'Partner ID, topic, and date are required' });
  }

  try {
    // Generate meeting links if online mode
    let sessionLink = venueOrLink || '';
    if (mode === 'online' && !sessionLink) {
      // Create a nice mock Google Meet Link or real google calendar meeting if token exists
      sessionLink = 'https://meet.google.com/' + Math.random().toString(36).substring(2, 5) + '-' + Math.random().toString(36).substring(2, 6) + '-' + Math.random().toString(36).substring(2, 5);
    }

    const newSession = await db.sessions.create({
      requester: req.user._id,
      provider: partnerId,
      topic,
      date,
      duration: duration || 60,
      mode: mode || 'online',
      venueOrLink: sessionLink,
      status: 'scheduled',
      feedbackCompleted: {
        requester: false,
        provider: false
      }
    });

    // Notify Partner
    const partner = await db.users.findById(partnerId);
    const notification = await db.notifications.create({
      user: partnerId,
      message: `${req.user.name} scheduled a Skill Swap session with you: "${topic}" on ${date}.`,
      type: 'scheduled'
    });

    sendRealTimeNotification(req, partnerId, notification);

    res.status(201).json(newSession);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error scheduling session' });
  }
});

// My Sessions
router.get('/sessions/my-sessions', authenticateToken, async (req, res) => {
  try {
    const list = await db.sessions.find();
    
    // Filter sessions involving the user
    const filtered = list.filter(s => 
      s.requester.toString() === req.user._id.toString() || 
      s.provider.toString() === req.user._id.toString()
    );

    const enriched = [];
    for (let session of filtered) {
      const partnerId = session.requester.toString() === req.user._id.toString() ? session.provider : session.requester;
      const partner = await db.users.findById(partnerId);
      if (partner) {
        const partnerClean = { ...partner };
        delete partnerClean.password;
        enriched.push({
          ...session,
          partner: partnerClean
        });
      }
    }

    // Sort by date (descending for completed/cancelled, ascending for scheduled)
    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch sessions' });
  }
});

// Update Session Status (Complete/Cancel)
router.post('/sessions/status/:sessionId', authenticateToken, async (req, res) => {
  const { status } = req.body; // 'completed' or 'cancelled'

  if (!['completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status update' });
  }

  try {
    const session = await db.sessions.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Validate that current user is participant
    const isParticipant = session.requester.toString() === req.user._id.toString() || session.provider.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: 'Unauthorized session modification' });

    const updatedSession = await db.sessions.findByIdAndUpdate(session._id, { status });

    // Notify other participant
    const partnerId = session.requester.toString() === req.user._id.toString() ? session.provider : session.requester;
    const notification = await db.notifications.create({
      user: partnerId,
      message: `Your session on "${session.topic}" has been marked as ${status} by ${req.user.name}.`,
      type: status
    });

    sendRealTimeNotification(req, partnerId, notification);

    res.json(updatedSession);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating session status' });
  }
});


// --- FEEDBACK ROUTES ---

// Submit Feedback
router.post('/feedback/submit', authenticateToken, async (req, res) => {
  const { sessionId, rating, comments } = req.body;

  if (!sessionId || !rating) {
    return res.status(400).json({ message: 'Session ID and rating (1-5) are required' });
  }

  try {
    const session = await db.sessions.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const isRequester = session.requester.toString() === req.user._id.toString();
    const isProvider = session.provider.toString() === req.user._id.toString();

    if (!isRequester && !isProvider) {
      return res.status(403).json({ message: 'You are not a participant in this session' });
    }

    const revieweeId = isRequester ? session.provider : session.requester;

    // Check if feedback already submitted by this user
    const existingFeedback = await db.feedbacks.findOne({
      session: sessionId,
      reviewer: req.user._id
    });

    if (existingFeedback) {
      return res.status(400).json({ message: 'You have already submitted feedback for this session' });
    }

    const newFeedback = await db.feedbacks.create({
      session: sessionId,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating: parseFloat(rating),
      comments: comments || ''
    });

    // Update session's feedback status
    const feedbackCompleted = { ...session.feedbackCompleted };
    if (isRequester) feedbackCompleted.requester = true;
    if (isProvider) feedbackCompleted.provider = true;

    await db.sessions.findByIdAndUpdate(sessionId, { feedbackCompleted });

    // Update reviewee rating
    const reviewee = await db.users.findById(revieweeId);
    if (reviewee) {
      const allReviews = await db.feedbacks.find({ reviewee: revieweeId });
      const totalReviews = allReviews.length;
      const sumRatings = allReviews.reduce((sum, f) => sum + f.rating, 0);
      const avgRating = totalReviews > 0 ? parseFloat((sumRatings / totalReviews).toFixed(1)) : 5.0;

      await db.users.findByIdAndUpdate(revieweeId, {
        rating: avgRating,
        reviewCount: totalReviews
      });
    }

    // Notify reviewee
    const notification = await db.notifications.create({
      user: revieweeId,
      message: `${req.user.name} left you feedback. Your rating is now ${reviewee.rating}!`,
      type: 'feedback'
    });

    sendRealTimeNotification(req, revieweeId, notification);

    res.status(201).json(newFeedback);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error submitting feedback' });
  }
});


// --- NOTIFICATIONS & MESSAGES ROUTES ---

// Get Notifications
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const list = await db.notifications.find({ user: req.user._id });
    res.json(list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching notifications' });
  }
});

// Mark Notification Read
router.post('/notifications/read/:id', authenticateToken, async (req, res) => {
  try {
    const updated = await db.notifications.findByIdAndUpdate(req.params.id, { read: true });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating notification' });
  }
});

// Mark All Notifications Read
router.post('/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    const list = await db.notifications.find({ user: req.user._id, read: false });
    for (let notif of list) {
      await db.notifications.findByIdAndUpdate(notif._id, { read: true });
    }
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating notifications' });
  }
});

// Chat History with a connection partner
router.get('/messages/chat/:userId', authenticateToken, async (req, res) => {
  try {
    const allMsgs = await db.messages.find();
    // Filter messages between req.user and req.params.userId
    const filtered = allMsgs.filter(m => 
      (m.sender.toString() === req.user._id.toString() && m.receiver.toString() === req.params.userId) ||
      (m.sender.toString() === req.params.userId && m.receiver.toString() === req.user._id.toString())
    );

    res.json(filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error retrieving messages' });
  }
});

// Send Chat Message
router.post('/messages/send', authenticateToken, async (req, res) => {
  const { receiverId, text } = req.body;

  if (!receiverId || !text) {
    return res.status(400).json({ message: 'Receiver ID and message text are required' });
  }

  try {
    const newMsg = await db.messages.create({
      sender: req.user._id,
      receiver: receiverId,
      text
    });

    // Notify receiver of new chat message in real time
    const io = req.app.get('socketio');
    if (io) {
      io.to(receiverId).emit('message', {
        ...newMsg,
        senderName: req.user.name
      });
    }

    // AUTO-REPLY MECHANISM:
    // Generate an automatic response after 1.5 seconds to make the app interactive
    setTimeout(async () => {
      try {
        const receiverUser = await db.users.findById(receiverId);
        const receiverName = receiverUser ? receiverUser.name : 'Peer';
        
        // Define some customized smart responses
        const defaultResponses = [
          `Hey! That sounds like a plan. Let's schedule a session soon!`,
          `Awesome! I'm usually free on weekends, does Saturday afternoon work?`,
          `Sounds good. I can definitely help with that. Let's coordinate via the calendar scheduler.`,
          `Hey there! Looking forward to swapping skills. Let me know when you want to connect.`,
          `Perfect! I've been wanting to learn your skills too. Let's make it happen.`
        ];
        
        // Select a custom response based on sender's text or random
        let replyText = defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
        const lowerText = text.toLowerCase();
        
        if (lowerText.includes('hello') || lowerText.includes('hey') || lowerText.includes('hi')) {
          replyText = `Hello! Glad to connect with you. What skills are we starting with?`;
        } else if (lowerText.includes('when') || lowerText.includes('free') || lowerText.includes('time')) {
          replyText = `I'm fairly flexible this week. You can click the calendar button in the sidebar or directly on my card to schedule a slot!`;
        } else if (lowerText.includes('meet') || lowerText.includes('online') || lowerText.includes('zoom') || lowerText.includes('link')) {
          replyText = `Yes, online works best. When we schedule, a Google Meet link will be automatically generated.`;
        }

        const replyMsg = await db.messages.create({
          sender: receiverId,
          receiver: req.user._id,
          text: replyText
        });

        if (io) {
          io.to(req.user._id.toString()).emit('message', {
            ...replyMsg,
            senderName: receiverName
          });
        }
      } catch (err) {
        console.error("Auto-reply trigger failed:", err.message);
      }
    }, 1500);

    res.status(201).json(newMsg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to send message' });
  }
});


// --- GOOGLE OAUTH MOCK/REAL ENDPOINTS ---

// Google API Calendar OAuth login url
router.get('/google/auth-url', authenticateToken, (req, res) => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID || 'mock-id',
    process.env.GOOGLE_CLIENT_SECRET || 'mock-secret',
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5173/google-callback'
  );

  if (!process.env.GOOGLE_CLIENT_ID) {
    // Return a mock url
    return res.json({ url: 'http://localhost:5173/google-callback?code=mock_code' });
  }

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar.events']
  });

  res.json({ url });
});

// Google OAuth callback
router.post('/google/callback', authenticateToken, async (req, res) => {
  const { code } = req.body;

  try {
    // If google ID is not set, mock the token connection
    if (!process.env.GOOGLE_CLIENT_ID || code === 'mock_code') {
      await db.users.findByIdAndUpdate(req.user._id, { googleConnected: true });
      return res.json({ message: 'Google Calendar successfully connected (Development Integration Mode)' });
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { tokens } = await oauth2Client.getToken(code);
    
    // Store tokens in user profile (encrypted or stored safely)
    await db.users.findByIdAndUpdate(req.user._id, { 
      googleConnected: true, 
      googleTokens: tokens 
    });

    res.json({ message: 'Google Calendar integrated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to process Google OAuth callback' });
  }
});

export default router;
