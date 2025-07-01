// src/components/ui/category-combobox.tsx
'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { Category } from '@/lib/constants';

interface CategoryComboboxProps {
  categories: Category[];
  value: string;
  onSelect: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
}

export function CategoryCombobox({
  categories,
  value,
  onSelect,
  placeholder = "یک دسته‌بندی انتخاب کنید...",
  emptyText = "دسته‌بندی یافت نشد."
}: CategoryComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const renderCategoryItems = (cats: Category[], prefix = '') => {
    let items: JSX.Element[] = [];
    cats.forEach(category => {
      items.push(
        <CommandItem
          key={category.value}
          value={category.name}
          onSelect={() => {
            onSelect(category.value);
            setOpen(false);
          }}
          className="flex items-center justify-between"
        >
          <span>
            {prefix} {category.name}
          </span>
          <Check
            className={cn(
              'h-4 w-4',
              value === category.value ? 'opacity-100' : 'opacity-0'
            )}
          />
        </CommandItem>
      );
      if (category.subCategories && category.subCategories.length > 0) {
        items = items.concat(renderCategoryItems(category.subCategories, `${prefix}—`));
      }
    });
    return items;
  };

  const getCategoryNameByValue = (val: string): string => {
    const findCat = (cats: Category[]): Category | undefined => {
        for (const cat of cats) {
            if (cat.value === val) return cat;
            if (cat.subCategories) {
                const found = findCat(cat.subCategories);
                if(found) return found;
            }
        }
        return undefined;
    }
    return findCat(categories)?.name || placeholder;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value ? getCategoryNameByValue(value) : placeholder}
          <ChevronsUpDown className="ms-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" dir="rtl">
        <Command>
          <CommandInput placeholder="جستجوی دسته‌بندی..." />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
                {renderCategoryItems(categories)}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
