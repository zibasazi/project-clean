/**
 * Wireframe Animation Components with Golden Ratio Proportions
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  Play, 
  Pause, 
  RotateCw, 
  RotateCcw, 
  FastForward, 
  Rewind, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Mute, 
  Unmute, 
  Settings, 
  MoreVertical, 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft, 
  ChevronRight, 
  ArrowLeft, 
  ArrowRight, 
  ArrowUp, 
  ArrowDown, 
  Maximize, 
  Minimize, 
  Copy, 
  ExternalLink, 
  Download, 
  Upload, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Grid, 
  List, 
  Map, 
  Calendar, 
  Clock, 
  Tag, 
  Star, 
  Heart, 
  Bookmark, 
  Share2, 
  Eye, 
  Edit, 
  Trash2, 
  X, 
  Check, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  InfoIcon, 
  HelpCircle, 
  QuestionMarkCircle, 
  ExclamationTriangle, 
  ExclamationCircle, 
  Minus, 
  Plus, 
  Equal, 
  Divide, 
  Percent, 
  Hash, 
  AtSign, 
  DollarSign, 
  Euro, 
  Pound, 
  Yen, 
  Rupee, 
  Bitcoin, 
  CreditCard, 
  Banknote, 
  Coins, 
  Wallet, 
  ShoppingCart, 
  ShoppingBag, 
  Package, 
  Truck, 
  Building, 
  Store, 
  Factory, 
  Warehouse, 
  Office, 
  School, 
  Hospital, 
  Church, 
  Mosque, 
  Temple, 
  Synagogue, 
  Library, 
  Museum, 
  Theater, 
  Cinema, 
  Stadium, 
  Park, 
  Garden, 
  Tree, 
  Flower, 
  Leaf, 
  Sun, 
  Moon, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  Wind, 
  Thermometer, 
  Droplets, 
  Umbrella, 
  SunIcon, 
  MoonIcon, 
  CloudIcon, 
  CloudRainIcon, 
  CloudSnowIcon, 
  CloudLightningIcon, 
  WindIcon, 
  ThermometerIcon, 
  DropletsIcon, 
  UmbrellaIcon
} from 'lucide-react';

// Animation Variants
type AnimationVariant = 'default' | 'compact' | 'extended' | 'minimal';
type AnimationType = 'fade' | 'slide' | 'scale' | 'rotate' | 'bounce' | 'pulse' | 'shake' | 'wiggle' | 'flip' | 'zoom';
type AnimationDirection = 'up' | 'down' | 'left' | 'right' | 'in' | 'out';
type AnimationTiming = 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'cubic-bezier';
type AnimationDuration = 'fast' | 'normal' | 'slow' | 'slower' | 'slowest';

// Animation Settings Interface
interface AnimationSettings {
  enabled: boolean;
  type: AnimationType;
  direction: AnimationDirection;
  timing: AnimationTiming;
  duration: AnimationDuration;
  delay: number;
  iteration: 'once' | 'infinite' | number;
  fillMode: 'none' | 'forwards' | 'backwards' | 'both';
  playState: 'running' | 'paused';
}

// Wireframe Animation Props
interface WireframeAnimationProps extends WireframeProps {
  settings: AnimationSettings;
  onSettingsChange: (settings: AnimationSettings) => void;
  className?: string;
}

// Wireframe Animation Component
export const WireframeAnimation: React.FC<WireframeAnimationProps> = ({
  settings,
  onSettingsChange,
  className,
  ...props
}) => {
  const animationClasses = cn(
    'space-y-4',
    className
  );

  const handleSettingChange = (key: keyof AnimationSettings, value: any) => {
    onSettingsChange({
      ...settings,
      [key]: value
    });
  };

  const getAnimationClasses = () => {
    if (!settings.enabled) return '';
    
    const baseClasses = 'animate-in';
    const typeClasses = {
      fade: 'fade-in',
      slide: `slide-in-from-${settings.direction}`,
      scale: 'zoom-in',
      rotate: 'rotate-in',
      bounce: 'bounce-in',
      pulse: 'pulse',
      shake: 'shake',
      wiggle: 'wiggle',
      flip: 'flip-in',
      zoom: 'zoom-in',
    };
    
    const durationClasses = {
      fast: 'duration-150',
      normal: 'duration-300',
      slow: 'duration-500',
      slower: 'duration-700',
      slowest: 'duration-1000',
    };
    
    const timingClasses = {
      linear: 'ease-linear',
      ease: 'ease-in-out',
      'ease-in': 'ease-in',
      'ease-out': 'ease-out',
      'ease-in-out': 'ease-in-out',
      'cubic-bezier': 'ease-[cubic-bezier(0.4,0,0.2,1)]',
    };
    
    return cn(
      baseClasses,
      typeClasses[settings.type],
      durationClasses[settings.duration],
      timingClasses[settings.timing],
      {
        'animate-pulse': settings.type === 'pulse',
        'animate-bounce': settings.type === 'bounce',
        'animate-ping': settings.type === 'pulse' && settings.iteration === 'infinite',
      }
    );
  };

  const SettingSelect: React.FC<{
    id: string;
    label: string;
    value: any;
    options: Array<{ value: any; label: string }>;
    onChange: (value: any) => void;
  }> = ({ id, label, value, options, onChange }) => {
    return (
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  };

  const SettingToggle: React.FC<{
    id: string;
    label: string;
    value: boolean;
    onChange: (value: boolean) => void;
  }> = ({ id, label, value, onChange }) => {
    return (
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
        <button
          onClick={() => onChange(!value)}
          className={cn(
            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
            value ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
          )}
        >
          <span
            className={cn(
              'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
              value ? 'translate-x-6' : 'translate-x-1'
            )}
          />
        </button>
      </div>
    );
  };

  return (
    <div className={animationClasses} {...props}>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          تنظیمات انیمیشن
        </h2>
        
        <div className="space-y-4">
          <SettingToggle
            id="enabled"
            label="فعال کردن انیمیشن"
            value={settings.enabled}
            onChange={(value) => handleSettingChange('enabled', value)}
          />
          
          {settings.enabled && (
            <>
              <SettingSelect
                id="type"
                label="نوع انیمیشن"
                value={settings.type}
                options={[
                  { value: 'fade', label: 'محو شدن' },
                  { value: 'slide', label: 'لغزش' },
                  { value: 'scale', label: 'مقیاس' },
                  { value: 'rotate', label: 'چرخش' },
                  { value: 'bounce', label: 'پرش' },
                  { value: 'pulse', label: 'نبض' },
                  { value: 'shake', label: 'تکان' },
                  { value: 'wiggle', label: 'جنبش' },
                  { value: 'flip', label: 'چرخش' },
                  { value: 'zoom', label: 'زوم' },
                ]}
                onChange={(value) => handleSettingChange('type', value)}
              />
              
              <SettingSelect
                id="direction"
                label="جهت انیمیشن"
                value={settings.direction}
                options={[
                  { value: 'up', label: 'بالا' },
                  { value: 'down', label: 'پایین' },
                  { value: 'left', label: 'چپ' },
                  { value: 'right', label: 'راست' },
                  { value: 'in', label: 'داخل' },
                  { value: 'out', label: 'خارج' },
                ]}
                onChange={(value) => handleSettingChange('direction', value)}
              />
              
              <SettingSelect
                id="timing"
                label="زمان‌بندی انیمیشن"
                value={settings.timing}
                options={[
                  { value: 'linear', label: 'خطی' },
                  { value: 'ease', label: 'آسان' },
                  { value: 'ease-in', label: 'آسان شروع' },
                  { value: 'ease-out', label: 'آسان پایان' },
                  { value: 'ease-in-out', label: 'آسان شروع و پایان' },
                  { value: 'cubic-bezier', label: 'منحنی بزیر' },
                ]}
                onChange={(value) => handleSettingChange('timing', value)}
              />
              
              <SettingSelect
                id="duration"
                label="مدت انیمیشن"
                value={settings.duration}
                options={[
                  { value: 'fast', label: 'سریع (150ms)' },
                  { value: 'normal', label: 'عادی (300ms)' },
                  { value: 'slow', label: 'آهسته (500ms)' },
                  { value: 'slower', label: 'خیلی آهسته (700ms)' },
                  { value: 'slowest', label: 'بسیار آهسته (1000ms)' },
                ]}
                onChange={(value) => handleSettingChange('duration', value)}
              />
              
              <SettingSelect
                id="iteration"
                label="تکرار انیمیشن"
                value={settings.iteration}
                options={[
                  { value: 'once', label: 'یک بار' },
                  { value: 'infinite', label: 'بی‌نهایت' },
                  { value: 2, label: 'دو بار' },
                  { value: 3, label: 'سه بار' },
                  { value: 5, label: 'پنج بار' },
                ]}
                onChange={(value) => handleSettingChange('iteration', value)}
              />
              
              <SettingSelect
                id="fillMode"
                label="حالت پر کردن"
                value={settings.fillMode}
                options={[
                  { value: 'none', label: 'هیچ' },
                  { value: 'forwards', label: 'جلو' },
                  { value: 'backwards', label: 'عقب' },
                  { value: 'both', label: 'هر دو' },
                ]}
                onChange={(value) => handleSettingChange('fillMode', value)}
              />
              
              <SettingSelect
                id="playState"
                label="وضعیت پخش"
                value={settings.playState}
                options={[
                  { value: 'running', label: 'در حال اجرا' },
                  { value: 'paused', label: 'متوقف' },
                ]}
                onChange={(value) => handleSettingChange('playState', value)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Wireframe Animated Element Component
export const WireframeAnimatedElement: React.FC<{
  children: React.ReactNode;
  animation: AnimationSettings;
  className?: string;
}> = ({ children, animation, className }) => {
  const animatedClasses = cn(
    {
      'animate-in': animation.enabled,
      'fade-in': animation.type === 'fade',
      'slide-in-from-up': animation.type === 'slide' && animation.direction === 'up',
      'slide-in-from-down': animation.type === 'slide' && animation.direction === 'down',
      'slide-in-from-left': animation.type === 'slide' && animation.direction === 'left',
      'slide-in-from-right': animation.type === 'slide' && animation.direction === 'right',
      'zoom-in': animation.type === 'scale' || animation.type === 'zoom',
      'rotate-in': animation.type === 'rotate',
      'bounce-in': animation.type === 'bounce',
      'pulse': animation.type === 'pulse',
      'shake': animation.type === 'shake',
      'wiggle': animation.type === 'wiggle',
      'flip-in': animation.type === 'flip',
    },
    {
      'duration-150': animation.duration === 'fast',
      'duration-300': animation.duration === 'normal',
      'duration-500': animation.duration === 'slow',
      'duration-700': animation.duration === 'slower',
      'duration-1000': animation.duration === 'slowest',
    },
    {
      'ease-linear': animation.timing === 'linear',
      'ease-in-out': animation.timing === 'ease',
      'ease-in': animation.timing === 'ease-in',
      'ease-out': animation.timing === 'ease-out',
      'ease-[cubic-bezier(0.4,0,0.2,1)]': animation.timing === 'cubic-bezier',
    },
    {
      'animate-once': animation.iteration === 'once',
      'animate-infinite': animation.iteration === 'infinite',
    },
    {
      'animate-paused': animation.playState === 'paused',
    },
    className
  );

  return (
    <div className={animatedClasses}>
      {children}
    </div>
  );
};

// Wireframe Animation Preview Component
export const WireframeAnimationPreview: React.FC<{
  animation: AnimationSettings;
  className?: string;
}> = ({ animation, className }) => {
  const previewClasses = cn(
    'w-32 h-32 bg-primary rounded-lg flex items-center justify-center text-primary-foreground',
    className
  );

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
        پیش‌نمایش انیمیشن
      </h3>
      
      <div className="flex justify-center">
        <WireframeAnimatedElement
          animation={animation}
          className={previewClasses}
        >
          <div className="text-center">
            <div className="text-2xl font-bold">A</div>
            <div className="text-xs">انیمیشن</div>
          </div>
        </WireframeAnimatedElement>
      </div>
    </div>
  );
};

// Wireframe Animation Timeline Component
export const WireframeAnimationTimeline: React.FC<{
  animations: Array<{
    id: string;
    name: string;
    start: number;
    duration: number;
    type: AnimationType;
  }>;
  onAnimationClick?: (animationId: string) => void;
  className?: string;
}> = ({ animations, onAnimationClick, className }) => {
  const timelineClasses = cn(
    'space-y-2',
    className
  );

  const totalDuration = Math.max(...animations.map(a => a.start + a.duration));

  return (
    <div className={timelineClasses}>
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
        جدول زمانی انیمیشن‌ها
      </h3>
      
      <div className="relative h-8 bg-gray-200 dark:bg-gray-700 rounded-md overflow-hidden">
        {animations.map((animation) => (
          <div
            key={animation.id}
            onClick={() => onAnimationClick?.(animation.id)}
            className="absolute h-full bg-primary rounded-sm cursor-pointer hover:bg-primary/80 transition-colors duration-200"
            style={{
              left: `${(animation.start / totalDuration) * 100}%`,
              width: `${(animation.duration / totalDuration) * 100}%`,
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center text-xs text-primary-foreground font-medium">
              {animation.name}
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>0ms</span>
        <span>{totalDuration}ms</span>
      </div>
    </div>
  );
};

export default WireframeAnimation;
