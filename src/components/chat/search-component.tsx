'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  X, 
  Filter, 
  Clock, 
  MessageCircle, 
  Users, 
  User,
  Calendar,
  File,
  Image as ImageIcon,
  Video,
  Music,
  MapPin,
  Phone,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import { 
  searchService, 
  SearchResult, 
  SearchFilters, 
  SearchOptions 
} from '@/lib/chat/search-service';
import { useChat } from '@/contexts/ChatContextNew';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface SearchComponentProps {
  className?: string;
  onResultSelect?: (result: SearchResult) => void;
  onClose?: () => void;
}

export const SearchComponent: React.FC<SearchComponentProps> = ({
  className,
  onResultSelect,
  onClose,
}) => {
  const { state } = useChat();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedResult, setSelectedResult] = useState<number>(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Load recent searches
  useEffect(() => {
    setRecentSearches(searchService.getRecentSearches());
  }, []);

  // Update search index when data changes
  useEffect(() => {
    searchService.updateIndex({
      conversations: state.conversations,
      messages: state.messages,
      users: state.users,
    });
  }, [state.conversations, state.messages, state.users]);

  // Search function
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    
    try {
      const searchResults = searchService.searchMessages(
        searchQuery,
        filters,
        { limit: 50, includeHighlights: true, maxHighlights: 3 }
      );
      
      setResults(searchResults);
      setSelectedResult(-1);
      
      // Add to recent searches
      searchService.addToRecentSearches(searchQuery);
      setRecentSearches(searchService.getRecentSearches());
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  }, [filters]);

  // Get suggestions
  const getSuggestions = useCallback((searchQuery: string) => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const suggestions = searchService.getSuggestions(searchQuery, 10);
    setSuggestions(suggestions);
  }, []);

  // Handle input change
  const handleInputChange = (value: string) => {
    setQuery(value);
    
    if (value.trim()) {
      getSuggestions(value);
      performSearch(value);
    } else {
      setResults([]);
      setSuggestions([]);
    }
  };

  // Handle result selection
  const handleResultSelect = (result: SearchResult) => {
    setSelectedResult(-1);
    onResultSelect?.(result);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedResult(prev => 
        prev < results.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedResult(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedResult >= 0 && results[selectedResult]) {
        handleResultSelect(results[selectedResult]);
      }
    } else if (e.key === 'Escape') {
      onClose?.();
    }
  };

  // Clear search
  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setSuggestions([]);
    setSelectedResult(-1);
    inputRef.current?.focus();
  };

  // Clear recent searches
  const clearRecentSearches = () => {
    searchService.clearRecentSearches();
    setRecentSearches([]);
  };

  // Get result icon
  const getResultIcon = (result: SearchResult) => {
    switch (result.type) {
      case 'message':
        return <MessageCircle className="w-4 h-4" />;
      case 'conversation':
        return <Users className="w-4 h-4" />;
      case 'user':
        return <User className="w-4 h-4" />;
      default:
        return <Search className="w-4 h-4" />;
    }
  };

  // Get message type icon
  const getMessageTypeIcon = (content: string) => {
    if (content.includes('📷') || content.includes('تصویر')) {
      return <ImageIcon className="w-3 h-3" />;
    } else if (content.includes('🎥') || content.includes('ویدیو')) {
      return <Video className="w-3 h-3" />;
    } else if (content.includes('🎵') || content.includes('صوت')) {
      return <Music className="w-3 h-3" />;
    } else if (content.includes('📍') || content.includes('موقعیت')) {
      return <MapPin className="w-3 h-3" />;
    } else if (content.includes('📞') || content.includes('تماس')) {
      return <Phone className="w-3 h-3" />;
    } else if (content.includes('📎') || content.includes('فایل')) {
      return <File className="w-3 h-3" />;
    }
    return null;
  };

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) {
      return 'همین الان';
    } else if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return `${minutes} دقیقه پیش`;
    } else if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours} ساعت پیش`;
    } else {
      const days = Math.floor(diff / 86400000);
      return `${days} روز پیش`;
    }
  };

  // Highlight text
  const highlightText = (text: string, highlights: any[]) => {
    if (highlights.length === 0) return text;
    
    let highlightedText = text;
    highlights.forEach(highlight => {
      const regex = new RegExp(`(${highlight.text})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-800">$1</mark>');
    });
    
    return highlightedText;
  };

  return (
    <div className={cn('flex flex-col h-full bg-white dark:bg-gray-900', className)}>
      {/* Search Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              ref={inputRef}
              placeholder="جستجو در پیام‌ها، گفتگوها و کاربران..."
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pl-10 pr-10"
              autoFocus
            />
            {query && (
              <Button
                size="sm"
                variant="ghost"
                onClick={clearSearch}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
          
          <Popover open={showFilters} onOpenChange={setShowFilters}>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="h-8 w-8 p-0"
              >
                <Filter className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="space-y-4">
                <h4 className="font-medium">فیلترهای جستجو</h4>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">نوع</label>
                  <div className="flex space-x-2">
                    {[
                      { value: 'all', label: 'همه' },
                      { value: 'message', label: 'پیام' },
                      { value: 'conversation', label: 'گفتگو' },
                      { value: 'user', label: 'کاربر' },
                    ].map(({ value, label }) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={filters.type === value ? 'default' : 'outline'}
                        onClick={() => setFilters(prev => ({ ...prev, type: value as any }))}
                        className="text-xs"
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">نوع پیام</label>
                  <div className="flex space-x-2">
                    {[
                      { value: 'text', label: 'متن' },
                      { value: 'image', label: 'تصویر' },
                      { value: 'video', label: 'ویدیو' },
                      { value: 'audio', label: 'صوت' },
                      { value: 'file', label: 'فایل' },
                    ].map(({ value, label }) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={filters.messageType === value ? 'default' : 'outline'}
                        onClick={() => setFilters(prev => ({ ...prev, messageType: value as any }))}
                        className="text-xs"
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setFilters({})}
                    className="flex-1"
                  >
                    پاک کردن فیلترها
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowFilters(false)}
                    className="flex-1"
                  >
                    اعمال
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          
          {onClose && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Search Results */}
      <ScrollArea className="flex-1">
        {!query && recentSearches.length > 0 && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                جستجوهای اخیر
              </h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={clearRecentSearches}
                className="h-6 w-6 p-0"
              >
                <RotateCcw className="w-3 h-3" />
              </Button>
            </div>
            <div className="space-y-1">
              {recentSearches.map((search, index) => (
                <Button
                  key={index}
                  size="sm"
                  variant="ghost"
                  onClick={() => handleInputChange(search)}
                  className="w-full justify-start text-sm"
                >
                  <Clock className="w-3 h-3 mr-2" />
                  {search}
                </Button>
              ))}
            </div>
          </div>
        )}

        {query && suggestions.length > 0 && (
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              پیشنهادات
            </h3>
            <div className="space-y-1">
              {suggestions.map((suggestion, index) => (
                <Button
                  key={index}
                  size="sm"
                  variant="ghost"
                  onClick={() => handleInputChange(suggestion)}
                  className="w-full justify-start text-sm"
                >
                  <Search className="w-3 h-3 mr-2" />
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        )}

        {query && results.length > 0 && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                نتایج جستجو ({results.length})
              </h3>
            </div>
            <div className="space-y-2">
              {results.map((result, index) => (
                <div
                  key={result.id}
                  className={cn(
                    'p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer transition-colors',
                    selectedResult === index 
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700' 
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  )}
                  onClick={() => handleResultSelect(result)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      {getResultIcon(result)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {result.title}
                        </h4>
                        {result.type === 'message' && getMessageTypeIcon(result.content)}
                        <Badge variant="secondary" className="text-xs">
                          {result.type === 'message' ? 'پیام' : 
                           result.type === 'conversation' ? 'گفتگو' : 'کاربر'}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {result.subtitle}
                      </p>
                      
                      <div 
                        className="text-sm text-gray-700 dark:text-gray-300"
                        dangerouslySetInnerHTML={{ 
                          __html: highlightText(result.content, result.highlights) 
                        }}
                      />
                      
                      <div className="flex items-center space-x-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <Calendar className="w-3 h-3" />
                        <span>{formatTimestamp(result.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {query && results.length === 0 && !isSearching && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
            <Search className="w-12 h-12 mb-4" />
            <p className="text-sm">هیچ نتیجه‌ای یافت نشد</p>
            <p className="text-xs mt-1">سعی کنید کلمات کلیدی مختلفی استفاده کنید</p>
          </div>
        )}

        {isSearching && (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
