import { WebSocketServer, WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import { rtdb } from '@/lib/firebase-admin';
import { RTDB_PATHS } from '@/lib/database/schema';

interface ChatWebSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

class ChatWebSocketServer {
  private wss: WebSocketServer;
  private clients: Map<string, ChatWebSocket> = new Map();
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(server: any) {
    this.wss = new WebSocketServer({ server });
    this.setupWebSocketServer();
    this.startHeartbeat();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: ChatWebSocket, request: IncomingMessage) => {
      console.log('New WebSocket connection');
      
      ws.isAlive = true;
      
      // Handle ping/pong for connection health
      ws.on('pong', () => {
        ws.isAlive = true;
      });

      // Handle incoming messages
      ws.on('message', async (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());
          await this.handleMessage(ws, message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
        }
      });

      // Handle connection close
      ws.on('close', () => {
        if (ws.userId) {
          this.clients.delete(ws.userId);
          this.updateUserPresence(ws.userId, false);
        }
        console.log('WebSocket connection closed');
      });

      // Handle errors
      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        if (ws.userId) {
          this.clients.delete(ws.userId);
        }
      });
    });
  }

  private async handleMessage(ws: ChatWebSocket, message: any) {
    switch (message.type) {
      case 'auth':
        await this.handleAuth(ws, message);
        break;
      case 'typing':
        await this.handleTyping(ws, message);
        break;
      case 'message':
        await this.handleChatMessage(ws, message);
        break;
      case 'join_conversation':
        await this.handleJoinConversation(ws, message);
        break;
      case 'leave_conversation':
        await this.handleLeaveConversation(ws, message);
        break;
      default:
        ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
    }
  }

  private async handleAuth(ws: ChatWebSocket, message: any) {
    const { userId } = message;
    
    if (!userId) {
      ws.send(JSON.stringify({ type: 'error', message: 'User ID is required' }));
      return;
    }

    ws.userId = userId;
    this.clients.set(userId, ws);
    
    // Update user presence
    await this.updateUserPresence(userId, true);
    
    ws.send(JSON.stringify({ 
      type: 'auth_success', 
      userId,
      message: 'Authentication successful' 
    }));
  }

  private async handleTyping(ws: ChatWebSocket, message: any) {
    if (!ws.userId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Not authenticated' }));
      return;
    }

    const { conversationId, isTyping } = message;
    
    if (!conversationId || typeof isTyping !== 'boolean') {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid typing data' }));
      return;
    }

    // Update typing indicator in RTDB
    const typingRef = rtdb.ref(`${RTDB_PATHS.TYPING_INDICATORS}/${conversationId}/${ws.userId}`);
    
    if (isTyping) {
      await typingRef.set({
        userId: ws.userId,
        isTyping: true,
        timestamp: Date.now()
      });
    } else {
      await typingRef.remove();
    }

    // Broadcast typing status to other participants
    this.broadcastToConversation(conversationId, {
      type: 'typing_update',
      userId: ws.userId,
      isTyping,
      timestamp: Date.now()
    }, ws.userId);
  }

  private async handleChatMessage(ws: ChatWebSocket, message: any) {
    if (!ws.userId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Not authenticated' }));
      return;
    }

    const { conversationId, content, type = 'text' } = message;
    
    if (!conversationId || !content) {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid message data' }));
      return;
    }

    // Create message in database
    const messageData = {
      conversationId,
      senderId: ws.userId,
      content,
      type,
      timestamp: Date.now(),
      status: 'sent'
    };

    // Broadcast message to conversation participants
    this.broadcastToConversation(conversationId, {
      type: 'new_message',
      ...messageData
    });
  }

  private async handleJoinConversation(ws: ChatWebSocket, message: any) {
    if (!ws.userId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Not authenticated' }));
      return;
    }

    const { conversationId } = message;
    
    if (!conversationId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Conversation ID is required' }));
      return;
    }

    // Subscribe to conversation updates
    const conversationRef = rtdb.ref(`${RTDB_PATHS.MESSAGES}/${conversationId}`);
    
    conversationRef.on('child_added', (snapshot) => {
      ws.send(JSON.stringify({
        type: 'conversation_update',
        data: snapshot.val()
      }));
    });

    ws.send(JSON.stringify({ 
      type: 'joined_conversation', 
      conversationId 
    }));
  }

  private async handleLeaveConversation(ws: ChatWebSocket, message: any) {
    const { conversationId } = message;
    
    if (conversationId) {
      const conversationRef = rtdb.ref(`${RTDB_PATHS.MESSAGES}/${conversationId}`);
      conversationRef.off();
    }

    ws.send(JSON.stringify({ 
      type: 'left_conversation', 
      conversationId 
    }));
  }

  private async updateUserPresence(userId: string, isOnline: boolean) {
    const presenceRef = rtdb.ref(`${RTDB_PATHS.PRESENCE}/${userId}`);
    
    await presenceRef.set({
      userId,
      isOnline,
      lastSeen: Date.now(),
      status: 'available'
    });
  }

  private broadcastToConversation(conversationId: string, message: any, excludeUserId?: string) {
    // This would need to be implemented based on your conversation participant logic
    // For now, we'll broadcast to all connected clients
    this.clients.forEach((client, userId) => {
      if (userId !== excludeUserId && client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  }

  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.clients.forEach((ws) => {
        if (!ws.isAlive) {
          ws.terminate();
          return;
        }
        
        ws.isAlive = false;
        ws.ping();
      });
    }, 30000); // 30 seconds
  }

  public close() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    this.wss.close();
  }
}

export default ChatWebSocketServer;
