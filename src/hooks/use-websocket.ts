// WebSocket Hook for React Components
import { useState, useEffect, useCallback, useRef } from 'react';
import { webSocketManager, WebSocketMessage, WebSocketEventHandlers } from '@/lib/websocket/client-manager';
import { useAuth } from '@/hooks/useAuth';

export interface UseWebSocketOptions {
  autoConnect?: boolean;
  reconnectOnMount?: boolean;
  onMessage?: (message: WebSocketMessage) => void;
  onOpen?: () => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (error: Event) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { 
    autoConnect = true, 
    reconnectOnMount = true,
    onMessage,
    onOpen,
    onClose,
    onError
  } = options;

  const { userProfile } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const [messageHistory, setMessageHistory] = useState<WebSocketMessage[]>([]);
  const [stats, setStats] = useState<any>(null);
  
  const messageHistoryRef = useRef<WebSocketMessage[]>([]);
  const maxHistorySize = 100;

  const connect = useCallback(async () => {
    if (!userProfile?.uid || isConnecting || isConnected) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const handlers: WebSocketEventHandlers = {
        onOpen: () => {
          setIsConnected(true);
          setIsConnecting(false);
          setError(null);
          onOpen?.();
        },
        onClose: (event) => {
          setIsConnected(false);
          setIsConnecting(false);
          onClose?.(event);
        },
        onError: (error) => {
          setIsConnected(false);
          setIsConnecting(false);
          setError('WebSocket connection error');
          onError?.(error);
        },
        onMessage: (message) => {
          setLastMessage(message);
          setMessageHistory(prev => {
            const newHistory = [...prev, message].slice(-maxHistorySize);
            messageHistoryRef.current = newHistory;
            return newHistory;
          });
          onMessage?.(message);
        }
      };

      await webSocketManager.connect(userProfile.uid, handlers);
    } catch (err: any) {
      setError(err.message);
      setIsConnecting(false);
    }
  }, [userProfile?.uid, isConnecting, isConnected, onMessage, onOpen, onClose, onError]);

  const disconnect = useCallback(() => {
    webSocketManager.disconnect();
    setIsConnected(false);
    setIsConnecting(false);
  }, []);

  const send = useCallback(async (message: WebSocketMessage) => {
    if (!isConnected) {
      throw new Error('WebSocket not connected');
    }
    return webSocketManager.send(message);
  }, [isConnected]);

  const sendAndWaitForResponse = useCallback(async (
    message: WebSocketMessage, 
    responseType: string
  ) => {
    if (!isConnected) {
      throw new Error('WebSocket not connected');
    }
    return webSocketManager.sendAndWaitForResponse(message, responseType);
  }, [isConnected]);

  // Auto-connect on mount
  useEffect(() => {
    if (autoConnect && userProfile?.uid && !isConnected && !isConnecting) {
      connect();
    }
  }, [autoConnect, userProfile?.uid, isConnected, isConnecting, connect]);

  // Update stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const currentStats = webSocketManager.stats;
      if (currentStats) {
        setStats(currentStats);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectOnMount) {
        disconnect();
      }
    };
  }, [disconnect, reconnectOnMount]);

  return {
    isConnected,
    isConnecting,
    error,
    lastMessage,
    messageHistory,
    stats,
    connect,
    disconnect,
    send,
    sendAndWaitForResponse
  };
}

// Specialized hooks for different message types
export function useChatWebSocket() {
  const { send, ...rest } = useWebSocket();

  const sendMessage = useCallback(async (content: string, conversationId: string) => {
    return send({
      type: 'chat:message',
      data: {
        content,
        conversationId,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  const sendTyping = useCallback(async (conversationId: string, isTyping: boolean) => {
    return send({
      type: 'chat:typing',
      data: {
        conversationId,
        isTyping,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  const joinConversation = useCallback(async (conversationId: string) => {
    return send({
      type: 'chat:join',
      data: {
        conversationId,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  const leaveConversation = useCallback(async (conversationId: string) => {
    return send({
      type: 'chat:leave',
      data: {
        conversationId,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  return {
    ...rest,
    sendMessage,
    sendTyping,
    joinConversation,
    leaveConversation
  };
}

export function useNotificationWebSocket() {
  const { send, ...rest } = useWebSocket();

  const subscribeToNotifications = useCallback(async (userId: string) => {
    return send({
      type: 'notification:subscribe',
      data: {
        userId,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  const markNotificationAsRead = useCallback(async (notificationId: string) => {
    return send({
      type: 'notification:read',
      data: {
        notificationId,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  return {
    ...rest,
    subscribeToNotifications,
    markNotificationAsRead
  };
}

export function usePresenceWebSocket() {
  const { send, ...rest } = useWebSocket();

  const updatePresence = useCallback(async (status: 'online' | 'away' | 'busy' | 'offline') => {
    return send({
      type: 'presence:update',
      data: {
        status,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  const subscribeToUserPresence = useCallback(async (userId: string) => {
    return send({
      type: 'presence:subscribe',
      data: {
        userId,
        timestamp: new Date().toISOString()
      }
    });
  }, [send]);

  return {
    ...rest,
    updatePresence,
    subscribeToUserPresence
  };
}
