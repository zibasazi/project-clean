'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { 
  Wifi, 
  WifiOff, 
  Clock, 
  Check, 
  CheckCheck, 
  Eye, 
  EyeOff,
  Volume2,
  VolumeX,
  Battery,
  Signal,
  AlertCircle
} from 'lucide-react';

export interface RealTimeIndicatorsProps {
  connectionStatus: 'connected' | 'connecting' | 'disconnected' | 'error';
  isOnline: boolean;
  lastSeen?: number;
  typingUsers?: string[];
  messageStatus?: 'sending' | 'sent' | 'delivered' | 'read';
  batteryLevel?: number;
  signalStrength?: number;
  className?: string;
}

export const RealTimeIndicators: React.FC<RealTimeIndicatorsProps> = ({
  connectionStatus,
  isOnline,
  lastSeen,
  typingUsers = [],
  messageStatus,
  batteryLevel,
  signalStrength,
  className
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Format last seen
  const formatLastSeen = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) {
      return 'همین الان';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} دقیقه پیش`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} ساعت پیش`;
    } else {
      return date.toLocaleDateString('fa-IR');
    }
  };

  // Get connection status color
  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'text-green-500';
      case 'connecting':
        return 'text-yellow-500';
      case 'disconnected':
        return 'text-gray-500';
      case 'error':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  // Get connection status text
  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'متصل';
      case 'connecting':
        return 'در حال اتصال...';
      case 'disconnected':
        return 'قطع شده';
      case 'error':
        return 'خطا در اتصال';
      default:
        return 'نامشخص';
    }
  };

  // Get message status icon
  const getMessageStatusIcon = () => {
    switch (messageStatus) {
      case 'sending':
        return <Clock className="w-3 h-3 text-gray-400" />;
      case 'sent':
        return <Check className="w-3 h-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      default:
        return null;
    }
  };

  // Get battery level color
  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-green-500';
    if (level > 20) return 'text-yellow-500';
    return 'text-red-500';
  };

  // Get signal strength color
  const getSignalColor = (strength: number) => {
    if (strength > 75) return 'text-green-500';
    if (strength > 50) return 'text-yellow-500';
    if (strength > 25) return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className={cn('flex items-center gap-2 text-xs', className)}>
      {/* Connection Status */}
      <div className="flex items-center gap-1">
        {connectionStatus === 'connected' ? (
          <Wifi className={cn('w-3 h-3', getConnectionStatusColor())} />
        ) : (
          <WifiOff className={cn('w-3 h-3', getConnectionStatusColor())} />
        )}
        <span className={cn('text-xs', getConnectionStatusColor())}>
          {getConnectionStatusText()}
        </span>
      </div>

      {/* Online Status */}
      <div className="flex items-center gap-1">
        {isOnline ? (
          <Eye className="w-3 h-3 text-green-500" />
        ) : (
          <EyeOff className="w-3 h-3 text-gray-500" />
        )}
        <span className={cn('text-xs', isOnline ? 'text-green-500' : 'text-gray-500')}>
          {isOnline ? 'آنلاین' : 'آفلاین'}
        </span>
      </div>

      {/* Last Seen */}
      {lastSeen && !isOnline && (
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-gray-500" />
          <span className="text-xs text-gray-500">
            {formatLastSeen(lastSeen)}
          </span>
        </div>
      )}

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="flex items-center gap-1">
          <div className="flex space-x-1">
            <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <span className="text-xs text-blue-500">
            {typingUsers.length === 1 
              ? `${typingUsers[0]} در حال تایپ...`
              : `${typingUsers.length} نفر در حال تایپ...`
            }
          </span>
        </div>
      )}

      {/* Message Status */}
      {messageStatus && (
        <div className="flex items-center gap-1">
          {getMessageStatusIcon()}
          <span className="text-xs text-gray-500">
            {messageStatus === 'sending' && 'در حال ارسال...'}
            {messageStatus === 'sent' && 'ارسال شد'}
            {messageStatus === 'delivered' && 'تحویل داده شد'}
            {messageStatus === 'read' && 'خوانده شد'}
          </span>
        </div>
      )}

      {/* Battery Level */}
      {batteryLevel !== undefined && (
        <div className="flex items-center gap-1">
          <Battery className={cn('w-3 h-3', getBatteryColor(batteryLevel))} />
          <span className={cn('text-xs', getBatteryColor(batteryLevel))}>
            {batteryLevel}%
          </span>
        </div>
      )}

      {/* Signal Strength */}
      {signalStrength !== undefined && (
        <div className="flex items-center gap-1">
          <Signal className={cn('w-3 h-3', getSignalColor(signalStrength))} />
          <span className={cn('text-xs', getSignalColor(signalStrength))}>
            {signalStrength}%
          </span>
        </div>
      )}

      {/* Current Time */}
      <div className="flex items-center gap-1">
        <Clock className="w-3 h-3 text-gray-500" />
        <span className="text-xs text-gray-500">
          {currentTime.toLocaleTimeString('fa-IR', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
          })}
        </span>
      </div>

      {/* Error Indicator */}
      {connectionStatus === 'error' && (
        <div className="flex items-center gap-1">
          <AlertCircle className="w-3 h-3 text-red-500" />
          <span className="text-xs text-red-500">
            خطا در اتصال
          </span>
        </div>
      )}
    </div>
  );
};

export default RealTimeIndicators;
