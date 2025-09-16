'use client';

import { ChatUser, ConnectionStatus } from './models';

export interface OnlineStatusUpdate {
  userId: string;
  isOnline: boolean;
  lastSeen: number;
  status: 'available' | 'busy' | 'away' | 'invisible';
}

export interface UserPresence {
  userId: string;
  isOnline: boolean;
  lastSeen: number;
  status: 'available' | 'busy' | 'away' | 'invisible';
  connectionStatus: ConnectionStatus;
  lastActivity: number;
}

export class OnlineStatusService {
  private static instance: OnlineStatusService;
  private presenceMap: Map<string, UserPresence> = new Map();
  private listeners: Set<(presence: UserPresence[]) => void> = new Set();
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private readonly HEARTBEAT_INTERVAL = 30000; // 30 seconds
  private readonly OFFLINE_TIMEOUT = 60000; // 1 minute

  static getInstance(): OnlineStatusService {
    if (!OnlineStatusService.instance) {
      OnlineStatusService.instance = new OnlineStatusService();
    }
    return OnlineStatusService.instance;
  }

  constructor() {
    this.startHeartbeat();
    this.setupVisibilityChangeListener();
  }

  // Subscribe to presence updates
  subscribe(listener: (presence: UserPresence[]) => void): () => void {
    this.listeners.add(listener);
    // Immediately call with current presence
    listener(Array.from(this.presenceMap.values()));
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Update user presence
  updatePresence(userId: string, updates: Partial<OnlineStatusUpdate>): void {
    const currentPresence = this.presenceMap.get(userId) || {
      userId,
      isOnline: false,
      lastSeen: Date.now(),
      status: 'available' as const,
      connectionStatus: 'disconnected' as ConnectionStatus,
      lastActivity: Date.now(),
    };

    const newPresence: UserPresence = {
      ...currentPresence,
      ...updates,
      lastActivity: Date.now(),
      connectionStatus: updates.isOnline ? 'connected' : 'disconnected',
    };

    this.presenceMap.set(userId, newPresence);
    this.notifyListeners();
  }

  // Set user as online
  setUserOnline(userId: string, status: 'available' | 'busy' | 'away' | 'invisible' = 'available'): void {
    this.updatePresence(userId, {
      isOnline: true,
      lastSeen: Date.now(),
      status,
    });
  }

  // Set user as offline
  setUserOffline(userId: string): void {
    this.updatePresence(userId, {
      isOnline: false,
      lastSeen: Date.now(),
    });
  }

  // Update user status
  updateUserStatus(userId: string, status: 'available' | 'busy' | 'away' | 'invisible'): void {
    this.updatePresence(userId, { status });
  }

  // Get user presence
  getUserPresence(userId: string): UserPresence | undefined {
    return this.presenceMap.get(userId);
  }

  // Get all online users
  getOnlineUsers(): UserPresence[] {
    return Array.from(this.presenceMap.values()).filter(presence => presence.isOnline);
  }

  // Get users by status
  getUsersByStatus(status: 'available' | 'busy' | 'away' | 'invisible'): UserPresence[] {
    return Array.from(this.presenceMap.values()).filter(presence => 
      presence.isOnline && presence.status === status
    );
  }

  // Check if user is online
  isUserOnline(userId: string): boolean {
    const presence = this.presenceMap.get(userId);
    return presence?.isOnline || false;
  }

  // Get user last seen
  getUserLastSeen(userId: string): number | null {
    const presence = this.presenceMap.get(userId);
    return presence?.lastSeen || null;
  }

  // Format last seen time
  formatLastSeen(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) { // Less than 1 minute
      return 'آنلاین';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes} دقیقه پیش`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours} ساعت پیش`;
    } else {
      const days = Math.floor(diff / 86400000);
      return `${days} روز پیش`;
    }
  }

  // Get status color
  getStatusColor(status: 'available' | 'busy' | 'away' | 'invisible'): string {
    switch (status) {
      case 'available':
        return 'text-green-500';
      case 'busy':
        return 'text-red-500';
      case 'away':
        return 'text-yellow-500';
      case 'invisible':
        return 'text-gray-500';
      default:
        return 'text-gray-500';
    }
  }

  // Get status icon
  getStatusIcon(status: 'available' | 'busy' | 'away' | 'invisible'): string {
    switch (status) {
      case 'available':
        return '🟢';
      case 'busy':
        return '🔴';
      case 'away':
        return '🟡';
      case 'invisible':
        return '⚪';
      default:
        return '⚪';
    }
  }

  // Get status text
  getStatusText(status: 'available' | 'busy' | 'away' | 'invisible'): string {
    switch (status) {
      case 'available':
        return 'در دسترس';
      case 'busy':
        return 'مشغول';
      case 'away':
        return 'دور از دسترس';
      case 'invisible':
        return 'نامرئی';
      default:
        return 'نامشخص';
    }
  }

  // Start heartbeat to check for offline users
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      const now = Date.now();
      let hasChanges = false;

      for (const [userId, presence] of this.presenceMap.entries()) {
        if (presence.isOnline && (now - presence.lastActivity) > this.OFFLINE_TIMEOUT) {
          this.presenceMap.set(userId, {
            ...presence,
            isOnline: false,
            connectionStatus: 'disconnected',
          });
          hasChanges = true;
        }
      }

      if (hasChanges) {
        this.notifyListeners();
      }
    }, this.HEARTBEAT_INTERVAL);
  }

  // Setup visibility change listener
  private setupVisibilityChangeListener(): void {
    if (typeof window !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          // User switched to another tab or minimized browser
          this.handleVisibilityChange(false);
        } else {
          // User returned to the tab
          this.handleVisibilityChange(true);
        }
      });

      // Handle page unload
      window.addEventListener('beforeunload', () => {
        this.handlePageUnload();
      });
    }
  }

  // Handle visibility change
  private handleVisibilityChange(isVisible: boolean): void {
    // This would typically update the current user's status
    // For now, we'll just log it
    console.log('Visibility changed:', isVisible);
  }

  // Handle page unload
  private handlePageUnload(): void {
    // This would typically set the current user as offline
    // For now, we'll just log it
    console.log('Page unloading, setting user offline');
  }

  // Notify all listeners
  private notifyListeners(): void {
    const presence = Array.from(this.presenceMap.values());
    this.listeners.forEach(listener => {
      try {
        listener(presence);
      } catch (error) {
        console.error('Error notifying presence listener:', error);
      }
    });
  }

  // Cleanup
  destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    this.listeners.clear();
    this.presenceMap.clear();
  }
}

// Export singleton instance
export const onlineStatusService = OnlineStatusService.getInstance();
