
'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Category } from '@/lib/constants';
import { ChevronLeft, ArrowRight, X, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CategorySelectorProps {
  nestedCategories: Category[];
  onSelectCategory: (categoryValue: string) => void;
  onClose: () => void;
  categoryIcons: { [key: string]: React.ElementType };
}

export function CategorySelector({
  nestedCategories,
  onSelectCategory,
  onClose,
  categoryIcons,
}: CategorySelectorProps) {
  const [history, setHistory] = React.useState<Category[]>([]);
  const [direction, setDirection] = React.useState(1);
  const [searchTerm, setSearchTerm] = React.useState('');

  const currentParent = history.length > 0 ? history[history.length - 1] : null;
  const categoriesToShow = currentParent ? currentParent.subCategories ?? [] : nestedCategories;

  const filteredCategories = React.useMemo(() => {
    if (!searchTerm) return categoriesToShow;
    const lowercasedFilter = searchTerm.toLowerCase().trim();
    if (!lowercasedFilter) return categoriesToShow;

    return categoriesToShow.filter(category =>
      category.name.toLowerCase().includes(lowercasedFilter)
    );
  }, [searchTerm, categoriesToShow]);


  const handleSelect = (category: Category) => {
    if (category.subCategories && category.subCategories.length > 0) {
      setDirection(1);
      setHistory(prev => [...prev, category]);
    } else {
      onSelectCategory(category.value);
    }
  };

  const handleSelectParentCategory = () => {
    if (currentParent) {
      onSelectCategory(currentParent.value);
    }
  };

  const handleBack = () => {
    setDirection(-1);
    setHistory(prev => prev.slice(0, -1));
  };
  
  const FADE_IN_VARIANTS = {
    initial: (direction: number) => ({ opacity: 0, x: direction > 0 ? '50%' : '-50%' }),
    animate: { opacity: 1, x: 0 },
    exit: (direction: number) => ({ opacity: 0, x: direction > 0 ? '-50%' : '50%' }),
  };
  
  const ListView = ({ categories }: { categories: Category[] }) => (
    <div className="flex flex-col">
      {currentParent && (
         <button
            onClick={handleSelectParentCategory}
            className="flex w-full items-center p-4 text-left transition-colors hover:bg-muted text-primary font-semibold text-base"
          >
            همه آگهی‌های {currentParent.name}
        </button>
      )}

      {categories.map((category) => {
        const Icon = !currentParent ? categoryIcons[category.slug] : undefined;
        const hasSubcategories = category.subCategories && category.subCategories.length > 0;
        
        return (
          <React.Fragment key={category.id}>
            <button
              onClick={() => handleSelect(category)}
              className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-muted border-b"
            >
              <div className="flex items-center gap-4">
                {Icon && <Icon className="h-6 w-6 text-muted-foreground" />}
                <span className="font-medium text-base">{category.name}</span>
              </div>
              {hasSubcategories && <ChevronLeft className="h-5 w-5 text-muted-foreground" />}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-background">
        <header className="flex flex-shrink-0 items-center justify-between border-b p-2">
            <Button variant="ghost" size="icon" onClick={history.length > 0 ? handleBack : onClose} aria-label="بازگشت">
                {history.length > 0 ? <ArrowRight className="h-5 w-5" /> : <X className="h-5 w-5" />}
            </Button>
            <h3 className="flex-1 text-center text-lg font-bold">
                {currentParent ? currentParent.name : 'دسته‌ها'}
            </h3>
             <div className="w-10" />
        </header>

         <div className="p-4 border-b">
            <div className="relative">
                <Input
                    placeholder="جستجو در دسته‌ها..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-11 ps-10"
                />
                 <Search className="absolute top-1/2 right-3 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
        </div>

        <div className="relative flex-1">
            <AnimatePresence initial={false} custom={direction}>
                <motion.div
                    key={currentParent?.id || 'root'}
                    custom={direction}
                    variants={FADE_IN_VARIANTS}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
                    className="absolute inset-0 h-full w-full"
                >
                    <ScrollArea className="h-full">
                       <ListView categories={filteredCategories} />
                    </ScrollArea>
                </motion.div>
            </AnimatePresence>
        </div>
    </div>
  );
}
