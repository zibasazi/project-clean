'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { X, CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface AdminNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface AdminNotificationContextType {
  notifications: AdminNotification[];
  addNotification: (notification: Omit<AdminNotification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const AdminNotificationContext = createContext<AdminNotificationContextType | undefined>(undefined);

export function AdminNotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  const addNotification = (notification: Omit<AdminNotification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification = { ...notification, id };
    
    setNotifications(prev => [...prev, newNotification]);

    // Auto remove after duration
    const duration = notification.duration || 5000;
    setTimeout(() => {
      removeNotification(id);
    }, duration);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return CheckCircle;
      case 'error':
        return XCircle;
      case 'warning':
        return AlertTriangle;
      case 'info':
        return Info;
      default:
        return Info;
    }
  };

  const getNotificationVariant = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return 'default';
      case 'error':
        return 'destructive';
      case 'warning':
        return 'default';
      case 'info':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <AdminNotificationContext.Provider
      value={{
        notifications,
        addNotification,
        removeNotification,
        clearAllNotifications,
      }}
    >
      {children}
      
      {/* Notification Container */}
      <div className="fixed top-4 left-4 z-50 space-y-2">
        {notifications.map((notification) => {
          const Icon = getNotificationIcon(notification.type);
          const variant = getNotificationVariant(notification.type);
          
          return (
            <Alert
              key={notification.id}
              variant={variant}
              className="w-96 shadow-lg border-l-4 border-l-blue-500"
            >
              <Icon className="h-4 w-4" />
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <AlertDescription className="font-medium">
                    {notification.title}
                  </AlertDescription>
                  <AlertDescription className="text-sm mt-1">
                    {notification.message}
                  </AlertDescription>
                  {notification.action && (
                    <button
                      onClick={notification.action.onClick}
                      className="text-sm text-blue-600 hover:text-blue-800 mt-2 underline"
                    >
                      {notification.action.label}
                    </button>
                  )}
                </div>
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="mr-2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </Alert>
          );
        })}
      </div>
    </AdminNotificationContext.Provider>
  );
}

export function useAdminNotification() {
  const context = useContext(AdminNotificationContext);
  if (context === undefined) {
    throw new Error('useAdminNotification must be used within an AdminNotificationProvider');
  }
  return context;
}
