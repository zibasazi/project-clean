'use client';

import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { 
  Search, 
  Clock, 
  TrendingUp, 
  MapPin, 
  Tag, 
  X, 
  Filter,
  Sparkles,
  Lightbulb,
  History,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  performSemanticSearch, 
  generateSearchSuggestions, 
  parseSearchQuery,
  type SearchResult,
  type SearchSuggestion 
} from '@/lib/smart-search';

interface SmartSearchProps {
  onSearch: (query: string, results: SearchResult[]) => void;
  onClear: () => void;
  placeholder?: string;
  className?: string;
  recentSearches?: string[];
  popularSearches?: string[];
  searchData?: any[];
}

export function SmartSearch({
  onSearch,
  onClear,
  placeholder = "جستجوی هوشمند نیازمندی‌ها...",
  className,
  recentSearches = [],
  popularSearches = [],
  searchData = []
}: SmartSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(recentSearches);
  const inputRef = useRef<HTMLInputElement>(null);

  // Generate suggestions when query changes
  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const newSuggestions = generateSearchSuggestions(
      query, 
      searchHistory, 
      popularSearches
    );
    setSuggestions(newSuggestions);
  }, [query, searchHistory, popularSearches]);

  // Handle search
  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setIsOpen(false);

    try {
      // Parse query for filters
      const { searchText, filters } = parseSearchQuery(searchQuery);
      
      // Perform semantic search
      const results = performSemanticSearch(searchText, searchData, filters);
      
      // Update search history
      const newHistory = [searchQuery, ...searchHistory.filter(s => s !== searchQuery)].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
      
      // Call parent handler
      onSearch(searchQuery, results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    handleSearch(suggestion.text);
  };

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch(query);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Clear search
  const clearSearch = () => {
    setQuery('');
    onClear();
    inputRef.current?.focus();
  };

  // Get suggestion icon
  const getSuggestionIcon = (type: SearchSuggestion['type']) => {
    switch (type) {
      case 'recent':
        return <History className="h-4 w-4" />;
      case 'popular':
        return <TrendingUp className="h-4 w-4" />;
      case 'category':
        return <Tag className="h-4 w-4" />;
      case 'location':
        return <MapPin className="h-4 w-4" />;
      case 'related':
        return <Lightbulb className="h-4 w-4" />;
      default:
        return <Search className="h-4 w-4" />;
    }
  };

  // Get suggestion color
  const getSuggestionColor = (type: SearchSuggestion['type']) => {
    switch (type) {
      case 'recent':
        return 'text-blue-600';
      case 'popular':
        return 'text-green-600';
      case 'category':
        return 'text-purple-600';
      case 'location':
        return 'text-orange-600';
      case 'related':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className={cn("relative", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyPress}
              onFocus={() => setIsOpen(true)}
              placeholder={placeholder}
              className="pl-10 pr-10 h-10"
              dir="rtl"
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearSearch}
                className="absolute left-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
            {isSearching && (
              <div className="absolute left-1 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
              </div>
            )}
          </div>
        </PopoverTrigger>
        
        <PopoverContent className="w-80 p-0" align="start">
          <Command>
            <CommandList>
              {suggestions.length === 0 && query.length < 2 && (
                <div className="p-4">
                  <div className="text-sm text-muted-foreground mb-3">
                    برای جستجو شروع به تایپ کنید...
                  </div>
                  
                  {/* Recent Searches */}
                  {searchHistory.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <History className="h-3 w-3" />
                        جستجوهای اخیر
                      </div>
                      <div className="space-y-1">
                        {searchHistory.slice(0, 3).map((search, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 p-2 rounded-md hover:bg-muted cursor-pointer"
                            onClick={() => {
                              setQuery(search);
                              handleSearch(search);
                            }}
                          >
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm">{search}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Popular Searches */}
                  {popularSearches.length > 0 && (
                    <div className="space-y-2 mt-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <TrendingUp className="h-3 w-3" />
                        جستجوهای محبوب
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {popularSearches.slice(0, 6).map((search, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                            onClick={() => {
                              setQuery(search);
                              handleSearch(search);
                            }}
                          >
                            {search}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {suggestions.length > 0 && (
                <CommandGroup>
                  {suggestions.map((suggestion, index) => (
                    <CommandItem
                      key={index}
                      onSelect={() => handleSuggestionClick(suggestion)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <div className={cn("flex items-center gap-2 flex-1", getSuggestionColor(suggestion.type))}>
                        {getSuggestionIcon(suggestion.type)}
                        <span>{suggestion.text}</span>
                        {suggestion.count && (
                          <Badge variant="outline" className="text-xs">
                            {suggestion.count}
                          </Badge>
                        )}
                      </div>
                      {suggestion.type === 'recent' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            const newHistory = searchHistory.filter(s => s !== suggestion.text);
                            setSearchHistory(newHistory);
                            localStorage.setItem('searchHistory', JSON.stringify(newHistory));
                          }}
                          className="h-6 w-6 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              
              {suggestions.length === 0 && query.length >= 2 && (
                <CommandEmpty>
                  <div className="text-center py-4">
                    <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      نتیجه‌ای برای "{query}" یافت نشد
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSearch(query)}
                      className="mt-2"
                    >
                      جستجو کن
                    </Button>
                  </div>
                </CommandEmpty>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      
      {/* Search Tips */}
      {query.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 p-2 bg-muted/50 rounded-md text-xs text-muted-foreground">
          <div className="flex items-center gap-1 mb-1">
            <Sparkles className="h-3 w-3" />
            <span className="font-medium">نکات جستجو:</span>
          </div>
          <div className="space-y-1">
            <p>• از کلمات کلیدی مرتبط استفاده کنید</p>
            <p>• برای فیلتر قیمت: "5 تا 10 میلیون"</p>
            <p>• برای فیلتر مکان: "تهران" یا "اصفهان"</p>
            <p>• برای فیلتر فوریت: "فوری" یا "عاجل"</p>
          </div>
        </div>
      )}
    </div>
  );
}
