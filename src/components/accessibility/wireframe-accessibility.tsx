/**
 * Wireframe Accessibility Components with Golden Ratio Proportions
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE } from '@/lib/wireframe-system';
import { 
  Eye, 
  EyeOff, 
  Volume2, 
  VolumeX, 
  Wifi, 
  WifiOff, 
  Battery, 
  Signal, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  XCircle2, 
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

// Accessibility Variants
type AccessibilityVariant = 'default' | 'compact' | 'extended' | 'minimal';
type AccessibilityLevel = 'AA' | 'AAA';
type AccessibilityFeature = 'focus' | 'contrast' | 'motion' | 'sound' | 'keyboard' | 'screenreader' | 'voice' | 'touch';

// Accessibility Settings Interface
interface AccessibilitySettings {
  highContrast: boolean;
  reducedMotion: boolean;
  largeText: boolean;
  focusVisible: boolean;
  keyboardNavigation: boolean;
  screenReader: boolean;
  voiceControl: boolean;
  touchFriendly: boolean;
  colorBlind: boolean;
  dyslexia: boolean;
  motor: boolean;
  cognitive: boolean;
}

// Wireframe Accessibility Props
interface WireframeAccessibilityProps extends WireframeProps {
  settings: AccessibilitySettings;
  onSettingsChange: (settings: AccessibilitySettings) => void;
  className?: string;
}

// Wireframe Accessibility Component
export const WireframeAccessibility: React.FC<WireframeAccessibilityProps> = ({
  settings,
  onSettingsChange,
  className,
  ...props
}) => {
  const accessibilityClasses = cn(
    'space-y-4',
    className
  );

  const handleSettingChange = (key: keyof AccessibilitySettings, value: boolean) => {
    onSettingsChange({
      ...settings,
      [key]: value
    });
  };

  const SettingToggle: React.FC<{
    id: string;
    label: string;
    description: string;
    icon: React.ComponentType<any>;
    value: boolean;
    onChange: (value: boolean) => void;
  }> = ({ id, label, description, icon: Icon, value, onChange }) => {
    return (
      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <Icon className="w-5 h-5 text-gray-500" />
          <div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
              {label}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {description}
            </p>
          </div>
        </div>
        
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
    <div className={accessibilityClasses} {...props}>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          تنظیمات دسترسی
        </h2>
        
        <div className="space-y-2">
          <SettingToggle
            id="highContrast"
            label="کنتراست بالا"
            description="افزایش کنتراست رنگ‌ها برای خوانایی بهتر"
            icon={Eye}
            value={settings.highContrast}
            onChange={(value) => handleSettingChange('highContrast', value)}
          />
          
          <SettingToggle
            id="reducedMotion"
            label="کاهش حرکت"
            description="کاهش انیمیشن‌ها و حرکت‌های اضافی"
            icon={VolumeX}
            value={settings.reducedMotion}
            onChange={(value) => handleSettingChange('reducedMotion', value)}
          />
          
          <SettingToggle
            id="largeText"
            label="متن بزرگ"
            description="افزایش اندازه متن برای خوانایی بهتر"
            icon={Plus}
            value={settings.largeText}
            onChange={(value) => handleSettingChange('largeText', value)}
          />
          
          <SettingToggle
            id="focusVisible"
            label="نمایش فوکوس"
            description="نمایش واضح عنصر فوکوس شده"
            icon={Eye}
            value={settings.focusVisible}
            onChange={(value) => handleSettingChange('focusVisible', value)}
          />
          
          <SettingToggle
            id="keyboardNavigation"
            label="ناوبری صفحه‌کلید"
            description="امکان ناوبری کامل با صفحه‌کلید"
            icon={Hash}
            value={settings.keyboardNavigation}
            onChange={(value) => handleSettingChange('keyboardNavigation', value)}
          />
          
          <SettingToggle
            id="screenReader"
            label="پشتیبانی از خواننده صفحه"
            description="بهینه‌سازی برای نرم‌افزارهای خواننده صفحه"
            icon={Volume2}
            value={settings.screenReader}
            onChange={(value) => handleSettingChange('screenReader', value)}
          />
          
          <SettingToggle
            id="voiceControl"
            label="کنترل صوتی"
            description="امکان کنترل با دستورات صوتی"
            icon={Microphone}
            value={settings.voiceControl}
            onChange={(value) => handleSettingChange('voiceControl', value)}
          />
          
          <SettingToggle
            id="touchFriendly"
            label="دوستدار لمس"
            description="بهینه‌سازی برای دستگاه‌های لمسی"
            icon={Hand}
            value={settings.touchFriendly}
            onChange={(value) => handleSettingChange('touchFriendly', value)}
          />
          
          <SettingToggle
            id="colorBlind"
            label="کوررنگی"
            description="پشتیبانی از کاربران کوررنگ"
            icon={Palette}
            value={settings.colorBlind}
            onChange={(value) => handleSettingChange('colorBlind', value)}
          />
          
          <SettingToggle
            id="dyslexia"
            label="دیسلکسی"
            description="پشتیبانی از کاربران مبتلا به دیسلکسی"
            icon={BookOpen}
            value={settings.dyslexia}
            onChange={(value) => handleSettingChange('dyslexia', value)}
          />
          
          <SettingToggle
            id="motor"
            label="محدودیت حرکتی"
            description="پشتیبانی از کاربران با محدودیت حرکتی"
            icon={Hand}
            value={settings.motor}
            onChange={(value) => handleSettingChange('motor', value)}
          />
          
          <SettingToggle
            id="cognitive"
            label="محدودیت شناختی"
            description="پشتیبانی از کاربران با محدودیت شناختی"
            icon={Brain}
            value={settings.cognitive}
            onChange={(value) => handleSettingChange('cognitive', value)}
          />
        </div>
      </div>
    </div>
  );
};

// Wireframe Focus Indicator Component
export const WireframeFocusIndicator: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const focusClasses = cn(
    'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900',
    className
  );

  return (
    <div className={focusClasses}>
      {children}
    </div>
  );
};

// Wireframe High Contrast Component
export const WireframeHighContrast: React.FC<{
  children: React.ReactNode;
  enabled: boolean;
  className?: string;
}> = ({ children, enabled, className }) => {
  const contrastClasses = cn(
    {
      'contrast-200 brightness-110': enabled,
    },
    className
  );

  return (
    <div className={contrastClasses}>
      {children}
    </div>
  );
};

// Wireframe Reduced Motion Component
export const WireframeReducedMotion: React.FC<{
  children: React.ReactNode;
  enabled: boolean;
  className?: string;
}> = ({ children, enabled, className }) => {
  const motionClasses = cn(
    {
      'motion-reduce': enabled,
    },
    className
  );

  return (
    <div className={motionClasses}>
      {children}
    </div>
  );
};

// Wireframe Large Text Component
export const WireframeLargeText: React.FC<{
  children: React.ReactNode;
  enabled: boolean;
  className?: string;
}> = ({ children, enabled, className }) => {
  const textClasses = cn(
    {
      'text-lg': enabled,
    },
    className
  );

  return (
    <div className={textClasses}>
      {children}
    </div>
  );
};

// Wireframe Screen Reader Text Component
export const WireframeScreenReaderText: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const srClasses = cn(
    'sr-only',
    className
  );

  return (
    <span className={srClasses}>
      {children}
    </span>
  );
};

// Wireframe Skip Link Component
export const WireframeSkipLink: React.FC<{
  href: string;
  children: React.ReactNode;
  className?: string;
}> = ({ href, children, className }) => {
  const skipClasses = cn(
    'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-lg',
    className
  );

  return (
    <a href={href} className={skipClasses}>
      {children}
    </a>
  );
};

// Wireframe ARIA Live Region Component
export const WireframeAriaLiveRegion: React.FC<{
  children: React.ReactNode;
  politeness?: 'polite' | 'assertive' | 'off';
  className?: string;
}> = ({ children, politeness = 'polite', className }) => {
  const liveClasses = cn(
    'sr-only',
    className
  );

  return (
    <div
      aria-live={politeness}
      aria-atomic="true"
      className={liveClasses}
    >
      {children}
    </div>
  );
};

// Wireframe Keyboard Navigation Component
export const WireframeKeyboardNavigation: React.FC<{
  children: React.ReactNode;
  enabled: boolean;
  className?: string;
}> = ({ children, enabled, className }) => {
  const navClasses = cn(
    {
      'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900': enabled,
    },
    className
  );

  return (
    <div className={navClasses}>
      {children}
    </div>
  );
};

// Wireframe Touch Target Component
export const WireframeTouchTarget: React.FC<{
  children: React.ReactNode;
  minSize?: number;
  className?: string;
}> = ({ children, minSize = 44, className }) => {
  const touchClasses = cn(
    'touch-manipulation',
    className
  );

  const style = {
    minHeight: `${minSize}px`,
    minWidth: `${minSize}px`,
  };

  return (
    <div className={touchClasses} style={style}>
      {children}
    </div>
  );
};

// Wireframe Color Blind Support Component
export const WireframeColorBlindSupport: React.FC<{
  children: React.ReactNode;
  enabled: boolean;
  className?: string;
}> = ({ children, enabled, className }) => {
  const colorBlindClasses = cn(
    {
      'filter contrast-125 brightness-110': enabled,
    },
    className
  );

  return (
    <div className={colorBlindClasses}>
      {children}
    </div>
  );
};

// Wireframe Dyslexia Support Component
export const WireframeDyslexiaSupport: React.FC<{
  children: React.ReactNode;
  enabled: boolean;
  className?: string;
}> = ({ children, enabled, className }) => {
  const dyslexiaClasses = cn(
    {
      'font-sans leading-relaxed tracking-wide': enabled,
    },
    className
  );

  return (
    <div className={dyslexiaClasses}>
      {children}
    </div>
  );
};

export default WireframeAccessibility;
