import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, 'db.json');

// --- Schema Definitions for MongoDB ---
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  avatar: { type: String, default: '' },
  avatarBorder: { type: String, default: 'none' },
  bio: { type: String, default: '' },
  title: { type: String, default: 'Learner' },
  location: { type: String, default: '' },
  teaches: { type: [String], default: [] },
  learns: { type: [String], default: [] },
  availability: { type: String, default: 'Flexible' },
  mode: { type: String, default: 'both' }, // 'online', 'offline', 'both'
  rating: { type: Number, default: 5.0 },
  reviewCount: { type: Number, default: 0 }
});

const ConnectionRequestSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

const SessionSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true },
  date: { type: String, required: true },
  duration: { type: Number, default: 60 }, // in minutes
  mode: { type: String, enum: ['online', 'offline'], default: 'online' },
  venueOrLink: { type: String, default: '' },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  feedbackCompleted: {
    requester: { type: Boolean, default: false },
    provider: { type: Boolean, default: false }
  },
  createdAt: { type: Date, default: Date.now }
});

const FeedbackSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comments: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const NotificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  type: { type: String, required: true }, // 'request', 'accepted', 'declined', 'scheduled', 'feedback'
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const MessageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

let MongoUserModel, MongoConnectionRequestModel, MongoSessionModel, MongoFeedbackModel, MongoNotificationModel, MongoMessageModel;

try {
  MongoUserModel = mongoose.model('User', UserSchema);
  MongoConnectionRequestModel = mongoose.model('ConnectionRequest', ConnectionRequestSchema);
  MongoSessionModel = mongoose.model('Session', SessionSchema);
  MongoFeedbackModel = mongoose.model('Feedback', FeedbackSchema);
  MongoNotificationModel = mongoose.model('Notification', NotificationSchema);
  MongoMessageModel = mongoose.model('Message', MessageSchema);
} catch (e) {
  MongoUserModel = mongoose.models.User;
  MongoConnectionRequestModel = mongoose.models.ConnectionRequest;
  MongoSessionModel = mongoose.models.Session;
  MongoFeedbackModel = mongoose.models.Feedback;
  MongoNotificationModel = mongoose.models.Notification;
  MongoMessageModel = mongoose.models.Message;
}

// --- JSON File Database Implementation ---
class JSONDb {
  constructor() {
    this.data = {
      users: [],
      connectionRequests: [],
      sessions: [],
      feedbacks: [],
      notifications: [],
      messages: []
    };
    this.load();
  }

  load() {
    if (fs.existsSync(DB_FILE_PATH)) {
      try {
        const raw = fs.readFileSync(DB_FILE_PATH, 'utf8');
        this.data = JSON.parse(raw);
        // Ensure all collections exist
        if (!this.data.users) this.data.users = [];
        if (!this.data.connectionRequests) this.data.connectionRequests = [];
        if (!this.data.sessions) this.data.sessions = [];
        if (!this.data.feedbacks) this.data.feedbacks = [];
        if (!this.data.notifications) this.data.notifications = [];
        if (!this.data.messages) this.data.messages = [];
      } catch (err) {
        console.error("Error reading JSON database, initializing empty DB:", err);
      }
    } else {
      this.save();
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error("Error saving JSON database:", err);
    }
  }

  generateId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  createModelAdapter(collectionName) {
    const db = this;
    return {
      find: async function (query = {}) {
        return db.data[collectionName].filter(item => {
          for (let key in query) {
            if (query[key] && typeof query[key] === 'object' && query[key].$in) {
              if (!query[key].$in.includes(item[key])) return false;
            } else if (query[key] && typeof query[key] === 'object' && query[key].$or) {
              // Simple OR check
              let match = false;
              for (let orQuery of query[key].$or) {
                // ...
              }
            } else if (item[key] !== query[key]) {
              return false;
            }
          }
          return true;
        });
      },
      findOne: async function (query = {}) {
        const items = await this.find(query);
        return items[0] || null;
      },
      findById: async function (id) {
        return db.data[collectionName].find(item => item._id === id || item.id === id) || null;
      },
      create: async function (doc) {
        const newDoc = {
          _id: db.generateId(),
          createdAt: new Date().toISOString(),
          ...doc
        };
        db.data[collectionName].push(newDoc);
        db.save();
        return newDoc;
      },
      findByIdAndUpdate: async function (id, updates, options = {}) {
        const index = db.data[collectionName].findIndex(item => item._id === id || item.id === id);
        if (index === -1) return null;
        
        let current = db.data[collectionName][index];
        let updated;
        if (updates.$set) {
          updated = { ...current, ...updates.$set };
        } else {
          updated = { ...current, ...updates };
        }
        db.data[collectionName][index] = updated;
        db.save();
        return updated;
      },
      deleteOne: async function (query = {}) {
        const initialLength = db.data[collectionName].length;
        db.data[collectionName] = db.data[collectionName].filter(item => {
          for (let key in query) {
            if (item[key] !== query[key]) return true;
          }
          return false;
        });
        db.save();
        return { deletedCount: initialLength - db.data[collectionName].length };
      },
      deleteMany: async function (query = {}) {
        return this.deleteOne(query);
      }
    };
  }
}

const localDb = new JSONDb();

// Unified Interface
export const db = {
  isMongo: false,
  users: null,
  connectionRequests: null,
  sessions: null,
  feedbacks: null,
  notifications: null,
  messages: null,
  
  async connect(mongoUri) {
    if (mongoUri) {
      try {
        console.log("Attempting to connect to MongoDB...");
        await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 3000
        });
        console.log("MongoDB Connected Successfully!");
        this.isMongo = true;
        this.users = MongoUserModel;
        this.connectionRequests = MongoConnectionRequestModel;
        this.sessions = MongoSessionModel;
        this.feedbacks = MongoFeedbackModel;
        this.notifications = MongoNotificationModel;
        this.messages = MongoMessageModel;
        return true;
      } catch (err) {
        console.warn("MongoDB connection failed. Falling back to Local JSON database.", err.message);
      }
    } else {
      console.log("No MONGODB_URI provided. Using Local JSON database.");
    }
    
    // Fallback to local JSON database
    this.isMongo = false;
    this.users = localDb.createModelAdapter('users');
    this.connectionRequests = localDb.createModelAdapter('connectionRequests');
    this.sessions = localDb.createModelAdapter('sessions');
    this.feedbacks = localDb.createModelAdapter('feedbacks');
    this.notifications = localDb.createModelAdapter('notifications');
    this.messages = localDb.createModelAdapter('messages');
    return false;
  }
};
