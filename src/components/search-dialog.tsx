'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Loader2, Search, Clock, TrendingUp, Filter } from 'lucide-react';

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { useDebounceValue } from 'usehooks-ts';
import { searchRequests } from '@/app/actions';
import type { Request } from '@/lib/mock-requests';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const [debouncedQuery] = useDebounceValue(query, 300);
  const [results, setResults] = React.useState<Request[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [recentSearches, setRecentSearches] = React.useState<string[]>([]);
  const [popularSearches] = React.useState([
    'املاک',
    'خودرو',
    'موبایل',
    'لپ‌تاپ',
    'کار',
    'خدمات'
  ]);

  // Load recent searches from localStorage
  React.useEffect(() => {
    const saved = localStorage.getItem('recent-searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (error) {
        console.error('Failed to load recent searches:', error);
      }
    }
  }, []);

  React.useEffect(() => {
    const fetchResults = async () => {
      if (debouncedQuery.length < 2) {
        setResults([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const searchResults = await searchRequests({ query: debouncedQuery });
        setResults(searchResults);
        
        // Add to recent searches
        if (debouncedQuery.trim()) {
          const newRecentSearches = [
            debouncedQuery,
            ...recentSearches.filter(s => s !== debouncedQuery)
          ].slice(0, 5);
          setRecentSearches(newRecentSearches);
          localStorage.setItem('recent-searches', JSON.stringify(newRecentSearches));
        }
      } catch (error) {
        console.error('Search failed:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debouncedQuery, recentSearches]);
  
  // Clear query when dialog closes
  React.useEffect(() => {
    if (!open) {
      setTimeout(() => {
          setQuery('');
          setResults([]);
      }, 150)
    }
  }, [open]);

  const onSelectResult = (requestId: string) => {
    router.push(`/requests/${requestId}`);
    onOpenChange(false);
  };

  const onSelectSearch = (searchQuery: string) => {
    setQuery(searchQuery);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recent-searches');
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="عنوان نیازمندی مورد نظر خود را بنویسید..."
        value={query}
        onValueChange={setQuery}
        aria-label="جستجو در نیازمندی‌ها"
      />
      <CommandList>
        {loading ? (
            <div className="flex items-center justify-center p-4 text-sm text-muted-foreground">
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
                در حال جستجو...
            </div>
        ) : results.length > 0 ? (
            <CommandGroup heading="نتایج جستجو">
                {results.map((request) => (
                <CommandItem
                    key={request.id}
                    value={request.title}
                    onSelect={() => onSelectResult(request.id)}
                    className="cursor-pointer"
                >
                    <FileText className="me-2 h-4 w-4" />
                    <div className="flex flex-col">
                        <span className="font-medium">{request.title}</span>
                        <span className="text-xs text-muted-foreground">{request.category}</span>
                    </div>
                    <Badge variant="secondary" className="mr-auto text-xs">
                        {request.location}
                    </Badge>
                </CommandItem>
                ))}
            </CommandGroup>
        ) : debouncedQuery.length < 2 && query.length > 0 ? (
             <div className="p-4 text-center text-sm text-muted-foreground">
                به تایپ کردن ادامه دهید...
            </div>
        ) : debouncedQuery.length < 2 ? (
            <>
                {recentSearches.length > 0 && (
                    <CommandGroup heading="جستجوهای اخیر">
                        {recentSearches.map((search, index) => (
                            <CommandItem
                                key={index}
                                value={search}
                                onSelect={() => onSelectSearch(search)}
                                className="cursor-pointer"
                            >
                                <Clock className="me-2 h-4 w-4" />
                                <span>{search}</span>
                            </CommandItem>
                        ))}
                        <CommandItem onSelect={clearRecentSearches} className="cursor-pointer text-muted-foreground">
                            <Filter className="me-2 h-4 w-4" />
                            <span>پاک کردن تاریخچه</span>
                        </CommandItem>
                    </CommandGroup>
                )}
                
                <CommandSeparator />
                
                <CommandGroup heading="جستجوهای محبوب">
                    {popularSearches.map((search, index) => (
                        <CommandItem
                            key={index}
                            value={search}
                            onSelect={() => onSelectSearch(search)}
                            className="cursor-pointer"
                        >
                            <TrendingUp className="me-2 h-4 w-4" />
                            <span>{search}</span>
                        </CommandItem>
                    ))}
                </CommandGroup>
            </>
        ) : (
            <CommandEmpty>نتیجه‌ای برای "{debouncedQuery}" یافت نشد.</CommandEmpty>
        )}
      </CommandList>
    </CommandDialog>
  );
}
