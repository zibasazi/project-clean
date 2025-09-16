'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { LoadingSpinner, Pulse, FadeIn } from './micro-interactions';

// Skeleton Loader
interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  lines?: number;
}

export function Skeleton({ 
  className, 
  width = '100%', 
  height = '1rem', 
  rounded = false, 
  lines = 1 
}: SkeletonProps) {
  if (lines > 1) {
    return (
      <div className={cn('space-y-2', className)}>
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'bg-gray-200 dark:bg-gray-700 animate-pulse',
              rounded ? 'rounded-full' : 'rounded',
              className
            )}
            style={{
              width: index === lines - 1 ? '75%' : width,
              height
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-gray-200 dark:bg-gray-700 animate-pulse',
        rounded ? 'rounded-full' : 'rounded',
        className
      )}
      style={{ width, height }}
    />
  );
}

// Message Skeleton
export function MessageSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex space-x-3 p-4', className)}>
      <Skeleton width={40} height={40} rounded />
      <div className="flex-1 space-y-2">
        <div className="flex items-center space-x-2">
          <Skeleton width={100} height={16} />
          <Skeleton width={60} height={12} />
        </div>
        <Skeleton width="80%" height={20} />
        <Skeleton width="60%" height={20} />
      </div>
    </div>
  );
}

// Conversation List Skeleton
export function ConversationListSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-2 p-4', className)}>
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center space-x-3 p-3">
          <Skeleton width={48} height={48} rounded />
          <div className="flex-1 space-y-2">
            <Skeleton width={120} height={16} />
            <Skeleton width={200} height={14} />
          </div>
          <div className="space-y-2">
            <Skeleton width={40} height={12} />
            <Skeleton width={20} height={20} rounded />
          </div>
        </div>
      ))}
    </div>
  );
}

// Chat Input Skeleton
export function ChatInputSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('p-4 border-t border-gray-200 dark:border-gray-700', className)}>
      <div className="flex items-center space-x-3">
        <Skeleton width={40} height={40} rounded />
        <Skeleton width="100%" height={40} rounded />
        <Skeleton width={40} height={40} rounded />
      </div>
    </div>
  );
}

// Button Loading State
interface ButtonLoadingProps {
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ButtonLoading({ 
  loading = false, 
  children, 
  className, 
  size = 'md' 
}: ButtonLoadingProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <button
      className={cn(
        'relative flex items-center justify-center space-x-2',
        loading && 'cursor-not-allowed opacity-70',
        className
      )}
      disabled={loading}
    >
      {loading && (
        <LoadingSpinner 
          size={size} 
          className={cn('absolute', sizeClasses[size])} 
        />
      )}
      <span className={cn(loading && 'opacity-0')}>
        {children}
      </span>
    </button>
  );
}

// Page Loading Overlay
interface PageLoadingProps {
  loading?: boolean;
  message?: string;
  className?: string;
}

export function PageLoading({ 
  loading = false, 
  message = 'در حال بارگذاری...', 
  className 
}: PageLoadingProps) {
  if (!loading) return null;

  return (
    <div className={cn(
      'fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-50',
      'flex items-center justify-center',
      className
    )}>
      <div className="text-center">
        <LoadingSpinner size="lg" className="mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">{message}</p>
      </div>
    </div>
  );
}

// Inline Loading
interface InlineLoadingProps {
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function InlineLoading({ 
  loading = false, 
  children, 
  className, 
  size = 'md' 
}: InlineLoadingProps) {
  return (
    <div className={cn('relative', className)}>
      {children}
      {loading && (
        <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex items-center justify-center">
          <LoadingSpinner size={size} />
        </div>
      )}
    </div>
  );
}

// Progress Loading
interface ProgressLoadingProps {
  progress: number;
  message?: string;
  className?: string;
  showPercentage?: boolean;
}

export function ProgressLoading({ 
  progress, 
  message = 'در حال بارگذاری...', 
  className,
  showPercentage = true
}: ProgressLoadingProps) {
  return (
    <div className={cn('w-full max-w-md mx-auto', className)}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600 dark:text-gray-400">{message}</span>
        {showPercentage && (
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {Math.round(progress)}%
          </span>
        )}
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
}

// Dots Loading
interface DotsLoadingProps {
  className?: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function DotsLoading({ className, color = 'blue', size = 'md' }: DotsLoadingProps) {
  const sizeClasses = {
    sm: 'w-1 h-1',
    md: 'w-2 h-2',
    lg: 'w-3 h-3'
  };

  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
    pink: 'bg-pink-500',
    gray: 'bg-gray-500'
  };

  return (
    <div className={cn('flex items-center space-x-1', className)}>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className={cn(
            'rounded-full animate-pulse',
            sizeClasses[size],
            colorClasses[color as keyof typeof colorClasses]
          )}
          style={{
            animationDelay: `${index * 200}ms`,
            animationDuration: '1000ms'
          }}
        />
      ))}
    </div>
  );
}

// Pulse Loading
interface PulseLoadingProps {
  className?: string;
  children: React.ReactNode;
  active?: boolean;
}

export function PulseLoading({ className, children, active = true }: PulseLoadingProps) {
  return (
    <Pulse className={className} active={active}>
      {children}
    </Pulse>
  );
}

// Fade Loading
interface FadeLoadingProps {
  className?: string;
  children: React.ReactNode;
  loading?: boolean;
  delay?: number;
}

export function FadeLoading({ 
  className, 
  children, 
  loading = false, 
  delay = 0 
}: FadeLoadingProps) {
  return (
    <FadeIn className={className} delay={delay}>
      {loading ? (
        <div className="flex items-center justify-center p-4">
          <LoadingSpinner />
        </div>
      ) : (
        children
      )}
    </FadeIn>
  );
}

// Shimmer Loading
interface ShimmerLoadingProps {
  className?: string;
  children: React.ReactNode;
  loading?: boolean;
}

export function ShimmerLoading({ className, children, loading = false }: ShimmerLoadingProps) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      {children}
      {loading && (
        <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      )}
    </div>
  );
}

// Wave Loading
interface WaveLoadingProps {
  className?: string;
  bars?: number;
  color?: string;
}

export function WaveLoading({ className, bars = 5, color = 'blue' }: WaveLoadingProps) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
    pink: 'bg-pink-500',
    gray: 'bg-gray-500'
  };

  return (
    <div className={cn('flex items-end space-x-1', className)}>
      {Array.from({ length: bars }).map((_, index) => (
        <div
          key={index}
          className={cn(
            'w-1 bg-gray-300 rounded-full animate-pulse',
            colorClasses[color as keyof typeof colorClasses]
          )}
          style={{
            height: `${20 + (index * 10)}px`,
            animationDelay: `${index * 100}ms`,
            animationDuration: '1000ms'
          }}
        />
      ))}
    </div>
  );
}

// Spinner Loading
interface SpinnerLoadingProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  text?: string;
}

export function SpinnerLoading({ 
  className, 
  size = 'md', 
  color = 'blue', 
  text 
}: SpinnerLoadingProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center space-y-2', className)}>
      <LoadingSpinner size={size} color={color} />
      {text && (
        <p className="text-sm text-gray-600 dark:text-gray-400">{text}</p>
      )}
    </div>
  );
}
