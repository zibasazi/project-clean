import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// In-memory stores (replace with DB like Postgres + Prisma in next step)
const users = new Map(); // uid -> { uid, displayName, email, createdAt }
const conversations = new Map(); // id -> { id, participants: [uid], updatedAt }
const messages = new Map(); // convId -> [{ id, senderId, text, type, mediaUrl, timestamp }]
const requests = new Map(); // id -> { id, title, description, categoryId, userId, createdAt }
const businesses = new Map(); // id -> { id, name, description, userId, createdAt }
const categories = new Map(); // id -> { id, name, slug, traits }

// Add some test data
const testUser1 = { uid: 'user1', email: 'test1@example.com', displayName: 'کاربر تست 1', createdAt: Date.now() };
const testUser2 = { uid: 'user2', email: 'test2@example.com', displayName: 'کاربر تست 2', createdAt: Date.now() };
users.set('user1', testUser1);
users.set('user2', testUser2);

const testConv = { id: 'conv1', participants: ['user1', 'user2'], updatedAt: Date.now() };
conversations.set('conv1', testConv);

const testMessages = [
  { id: 'msg1', senderId: 'user1', text: 'سلام! چطوری؟', type: 'text', timestamp: Date.now() - 10000 },
  { id: 'msg2', senderId: 'user2', text: 'سلام، مرسی خوبم تو چطوری؟', type: 'text', timestamp: Date.now() - 5000 },
];
messages.set('conv1', testMessages);

const testCategory = { id: 'cat1', name: 'املاک', slug: 'real-estate', traits: [], createdAt: Date.now() };
categories.set('cat1', testCategory);

const testRequest = { 
  id: 'req1', 
  title: 'فروش آپارتمان 100 متری', 
  description: 'آپارتمان نوساز در منطقه خوب', 
  categoryId: 'cat1', 
  userId: 'user1', 
  createdAt: Date.now() 
};
requests.set('req1', testRequest);

// Basic REST
app.get('/health', (req, res) => res.json({ ok: true }));

// Auth endpoints
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  // Simple auth simulation
  const uid = `user_${Date.now()}`;
  const user = { uid, email, displayName: email.split('@')[0], createdAt: Date.now() };
  users.set(uid, user);
  res.json({ user, token: `token_${uid}` });
});

// Categories
app.get('/categories', (req, res) => {
  res.json(Array.from(categories.values()));
});

app.post('/categories', (req, res) => {
  const { name, slug, traits } = req.body;
  const id = `cat_${Date.now()}`;
  const category = { id, name, slug, traits, createdAt: Date.now() };
  categories.set(id, category);
  res.json(category);
});

// Requests (آگهی‌ها)
app.get('/requests', (req, res) => {
  const list = Array.from(requests.values()).sort((a, b) => b.createdAt - a.createdAt);
  res.json(list);
});

app.get('/requests/:id', (req, res) => {
  const request = requests.get(req.params.id);
  if (!request) return res.status(404).json({ error: 'Not found' });
  res.json(request);
});

app.post('/requests', (req, res) => {
  const { title, description, categoryId, userId } = req.body;
  const id = `req_${Date.now()}`;
  const request = { id, title, description, categoryId, userId, createdAt: Date.now() };
  requests.set(id, request);
  res.json(request);
});

// Businesses
app.get('/businesses', (req, res) => {
  const list = Array.from(businesses.values()).sort((a, b) => b.createdAt - a.createdAt);
  res.json(list);
});

app.post('/businesses', (req, res) => {
  const { name, description, userId } = req.body;
  const id = `biz_${Date.now()}`;
  const business = { id, name, description, userId, createdAt: Date.now() };
  businesses.set(id, business);
  res.json(business);
});

// Chat
app.get('/conversations/:uid', (req, res) => {
  const { uid } = req.params;
  const list = Array.from(conversations.values()).filter((c) => c.participants.includes(uid));
  res.json(list.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)));
});

app.get('/messages/:conversationId', (req, res) => {
  const convId = req.params.conversationId;
  const list = messages.get(convId) || [];
  const before = req.query.before ? Number(req.query.before) : undefined;
  const limit = req.query.limit ? Math.min(Number(req.query.limit), 50) : 20;
  let filtered = list;
  if (before) {
    filtered = list.filter((m) => m.timestamp < before);
  }
  const result = filtered.slice(-limit);
  res.json(result);
});

// Uploads (store on disk for now)
const upload = multer({ dest: 'uploads/' });
app.post('/upload', upload.single('file'), (req, res) => {
  res.json({ url: `/uploads/${req.file.filename}`, type: req.file.mimetype });
});
app.use('/uploads', express.static('uploads'));

// WebSocket events
io.on('connection', (socket) => {
  socket.on('join', ({ uid }) => {
    if (!uid) return;
    const user = users.get(uid) || { uid };
    user.online = true;
    user.lastSeen = Date.now();
    users.set(uid, user);
    socket.data.uid = uid;
    io.emit('presence', { uid, online: true, lastSeen: user.lastSeen });
  });

  socket.on('disconnect', () => {
    const uid = socket.data.uid;
    if (!uid) return;
    const user = users.get(uid) || { uid };
    user.online = false;
    user.lastSeen = Date.now();
    users.set(uid, user);
    io.emit('presence', { uid, online: false, lastSeen: user.lastSeen });
  });

  socket.on('join-conversation', ({ conversationId }) => {
    if (!conversationId) return;
    socket.join(conversationId);
  });

  socket.on('send-message', ({ conversationId, senderId, recipientId, text, type, mediaUrl, clientTempId }) => {
    if (!conversationId || !senderId) return;
    const conv = conversations.get(conversationId) || { id: conversationId, participants: [senderId, recipientId].filter(Boolean), updatedAt: Date.now() };
    conv.updatedAt = Date.now();
    conversations.set(conversationId, conv);
    const list = messages.get(conversationId) || [];
    const msg = { id: `${Date.now()}-${Math.random()}`, senderId, text, type: type || 'text', mediaUrl, timestamp: Date.now(), readBy: { [senderId]: true } };
    list.push(msg);
    messages.set(conversationId, list);
    // Ack to sender to reconcile temp id
    socket.emit('message-ack', { conversationId, clientTempId, message: msg });
    // Broadcast to room
    io.to(conversationId).emit('new-message', { conversationId, message: msg });
  });

  socket.on('typing', ({ conversationId, uid, isTyping }) => {
    if (!conversationId) return;
    io.to(conversationId).emit('typing', { uid, isTyping });
  });

  socket.on('mark-read', ({ conversationId, uid }) => {
    if (!conversationId || !uid) return;
    const list = messages.get(conversationId) || [];
    let latest = 0;
    for (const m of list) {
      if (m.senderId !== uid) {
        if (!m.readBy) m.readBy = {};
        m.readBy[uid] = true;
        latest = Math.max(latest, m.timestamp || 0);
      }
    }
    io.to(conversationId).emit('messages-read', { conversationId, readerId: uid, upTo: latest });
  });

  socket.on('edit-message', ({ conversationId, messageId, uid, newText }) => {
    if (!conversationId || !messageId || !uid) return;
    const list = messages.get(conversationId) || [];
    const m = list.find((x) => x.id === messageId);
    if (!m || m.senderId !== uid) return;
    m.text = newText;
    m.editedAt = Date.now();
    io.to(conversationId).emit('message-edited', { conversationId, message: m });
  });

  socket.on('delete-message', ({ conversationId, messageId, uid }) => {
    if (!conversationId || !messageId || !uid) return;
    const list = messages.get(conversationId) || [];
    const idx = list.findIndex((x) => x.id === messageId);
    if (idx === -1 || list[idx].senderId !== uid) return;
    const removed = list.splice(idx, 1)[0];
    messages.set(conversationId, list);
    io.to(conversationId).emit('message-deleted', { conversationId, messageId: removed.id });
  });
});

app.post('/send-message', (req, res) => {
  const { conversationId, senderId, recipientId, text, type, mediaUrl } = req.body || {};
  if (!conversationId || !senderId) return res.status(400).json({ error: 'bad request' });
  const conv = conversations.get(conversationId) || { id: conversationId, participants: [senderId, recipientId].filter(Boolean), updatedAt: Date.now() };
  conv.updatedAt = Date.now();
  conversations.set(conversationId, conv);
  const list = messages.get(conversationId) || [];
  const msg = { id: `${Date.now()}-${Math.random()}`, senderId, text, type: type || 'text', mediaUrl, timestamp: Date.now(), readBy: { [senderId]: true } };
  list.push(msg);
  messages.set(conversationId, list);
  io.to(conversationId).emit('new-message', { conversationId, message: msg });
  res.json({ success: true, id: msg.id });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Local backend listening on http://localhost:${PORT}`);
});


