// Simple WebSocket Server for Chat System
const WebSocket = require('ws');
const http = require('http');

const PORT = 3001;

// Create HTTP server
const server = http.createServer();

// Create WebSocket server
const wss = new WebSocket.Server({ 
  server,
  path: '/'
});

// Store connected users
const connectedUsers = new Map();

console.log(`🚀 Starting WebSocket server on port ${PORT}...`);

wss.on('connection', (ws, req) => {
  console.log('🔌 New WebSocket connection');
  
  // Extract userId from query parameters
  const url = new URL(req.url, `http://${req.headers.host}`);
  const userId = url.searchParams.get('userId');
  
  if (!userId) {
    console.log('❌ No userId provided, closing connection');
    ws.close(1000, 'No userId provided');
    return;
  }
  
  console.log(`👤 User connected: ${userId}`);
  
  // Store user connection
  connectedUsers.set(userId, {
    ws,
    userId,
    connectedAt: new Date(),
    lastActivity: new Date()
  });
  
  // Send welcome message
  ws.send(JSON.stringify({
    type: 'connection:open',
    data: {
      userId,
      message: 'Connected to chat server',
      timestamp: new Date().toISOString()
    }
  }));
  
  // Handle incoming messages
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      console.log(`📥 Received message from ${userId}:`, message.type);
      
      // Update last activity
      const user = connectedUsers.get(userId);
      if (user) {
        user.lastActivity = new Date();
      }
      
      // Handle different message types
      switch (message.type) {
        case 'message':
          handleMessage(ws, message.data, userId);
          break;
        case 'typing':
          handleTyping(ws, message.data, userId);
          break;
        case 'ping':
          ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
          break;
        default:
          console.log(`❓ Unknown message type: ${message.type}`);
      }
      
    } catch (error) {
      console.error('❌ Error parsing message:', error);
      ws.send(JSON.stringify({
        type: 'error',
        data: { message: 'Invalid message format' }
      }));
    }
  });
  
  // Handle connection close
  ws.on('close', (code, reason) => {
    console.log(`🔌 User ${userId} disconnected: ${code} - ${reason}`);
    connectedUsers.delete(userId);
  });
  
  // Handle errors
  ws.on('error', (error) => {
    console.error(`❌ WebSocket error for user ${userId}:`, error);
    connectedUsers.delete(userId);
  });
});

// Handle message broadcasting
function handleMessage(ws, data, senderId) {
  console.log(`💬 Message from ${senderId} to conversation ${data.conversationId}: ${data.content}`);
  
  // Broadcast to all users in the conversation
  // In a real implementation, you would store conversation participants
  // and only send to those users
  
  const message = {
    type: 'message:received',
    data: {
      ...data,
      senderId,
      timestamp: new Date().toISOString(),
      messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
  };
  
  // For now, broadcast to all connected users
  connectedUsers.forEach((user, userId) => {
    if (user.ws.readyState === WebSocket.OPEN) {
      user.ws.send(JSON.stringify(message));
    }
  });
}

// Handle typing indicators
function handleTyping(ws, data, senderId) {
  console.log(`⌨️ Typing indicator from ${senderId}: ${data.isTyping ? 'typing' : 'stopped'}`);
  
  const typingMessage = {
    type: 'typing:indicator',
    data: {
      ...data,
      senderId,
      timestamp: new Date().toISOString()
    }
  };
  
  // Broadcast typing indicator to all users
  connectedUsers.forEach((user, userId) => {
    if (userId !== senderId && user.ws.readyState === WebSocket.OPEN) {
      user.ws.send(JSON.stringify(typingMessage));
    }
  });
}

// Start server
server.listen(PORT, () => {
  console.log(`✅ WebSocket server running on ws://localhost:${PORT}`);
  console.log(`📊 Ready to accept connections`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down WebSocket server...');
  
  // Close all connections
  connectedUsers.forEach((user) => {
    user.ws.close(1000, 'Server shutting down');
  });
  
  server.close(() => {
    console.log('✅ WebSocket server closed');
    process.exit(0);
  });
});

// Health check endpoint
server.on('request', (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'healthy',
      connectedUsers: connectedUsers.size,
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});
