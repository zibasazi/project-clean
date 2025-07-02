'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Loader2 } from 'lucide-react';

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useDebounceValue } from 'usehooks-ts';
import { searchRequests } from '@/app/actions';
import type { Request } from '@/lib/mock-requests';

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
      } catch (error) {
        console.error('Search failed:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debouncedQuery]);
  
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
                    <span>{request.title}</span>
                </CommandItem>
                ))}
            </CommandGroup>
        ) : debouncedQuery.length < 2 && query.length > 0 ? (
             <div className="p-4 text-center text-sm text-muted-foreground">
                به تایپ کردن ادامه دهید...
            </div>
        ) : debouncedQuery.length < 2 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
                حداقل ۲ کاراکتر برای جستجو وارد کنید.
            </div>
        ) : (
            <CommandEmpty>نتیجه‌ای برای "{debouncedQuery}" یافت نشد.</CommandEmpty>
        )}
      </CommandList>
    </CommandDialog>
  );
}
