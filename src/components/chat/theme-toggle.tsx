'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  Sun, 
  Moon, 
  Monitor, 
  Palette
} from 'lucide-react';
import { 
  themeService, 
  Theme, 
  ThemeConfig 
} from '@/lib/chat/theme-service';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  className,
  showLabel = false,
  size = 'md',
}) => {
  const [config, setConfig] = useState<ThemeConfig>(themeService.getConfig());

  useEffect(() => {
    const unsubscribe = themeService.subscribe(setConfig);
    return unsubscribe;
  }, []);

  const handleThemeChange = (theme: Theme) => {
    themeService.setTheme(theme);
  };

  const getThemeIcon = (theme: Theme) => {
    switch (theme) {
      case 'light':
        return <Sun className="w-4 h-4" />;
      case 'dark':
        return <Moon className="w-4 h-4" />;
      case 'auto':
        return <Monitor className="w-4 h-4" />;
      default:
        return <Palette className="w-4 h-4" />;
    }
  };

  const getThemeLabel = (theme: Theme) => {
    switch (theme) {
      case 'light':
        return 'روشن';
      case 'dark':
        return 'تاریک';
      case 'auto':
        return 'خودکار';
      default:
        return 'نامشخص';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-6 w-6';
      case 'md':
        return 'h-8 w-8';
      case 'lg':
        return 'h-10 w-10';
      default:
        return 'h-8 w-8';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          className={cn(
            getSizeClasses(),
            'p-0',
            className
          )}
        >
          {getThemeIcon(config.theme)}
          {showLabel && (
            <span className="mr-2 text-sm">
              {getThemeLabel(config.theme)}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>انتخاب تم</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {[
          { value: 'light' as Theme, label: 'روشن', icon: Sun },
          { value: 'dark' as Theme, label: 'تاریک', icon: Moon },
          { value: 'auto' as Theme, label: 'خودکار', icon: Monitor },
        ].map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem
            key={value}
            onClick={() => handleThemeChange(value)}
            className="flex items-center gap-2"
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
            {config.theme === value && (
              <div className="w-2 h-2 bg-blue-500 rounded-full ml-auto" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Simple theme toggle button
interface SimpleThemeToggleProps {
  className?: string;
}

export const SimpleThemeToggle: React.FC<SimpleThemeToggleProps> = ({
  className,
}) => {
  const [config, setConfig] = useState<ThemeConfig>(themeService.getConfig());

  useEffect(() => {
    const unsubscribe = themeService.subscribe(setConfig);
    return unsubscribe;
  }, []);

  const handleToggle = () => {
    themeService.toggleTheme();
  };

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={handleToggle}
      className={cn('h-8 w-8 p-0', className)}
    >
      {config.isDark ? (
        <Sun className="w-4 h-4" />
      ) : (
        <Moon className="w-4 h-4" />
      )}
    </Button>
  );
};
