'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Dot, ArrowRight, ChevronRight, ArrowLeft } from 'lucide-react';
import type { Category } from '@/lib/constants';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { SheetTitle } from './ui/sheet';

interface CategorySelectorProps {
  isDesktop: boolean;
  nestedCategories: Category[];
  onSelectCategory: (categoryValue: string) => void;
  onClose: () => void;
  categoryIcons: { [key: string]: React.ElementType };
}

const DesktopView = ({
    nestedCategories,
    onSelectCategory,
    categoryIcons,
}: Omit<CategorySelectorProps, 'isDesktop' | 'onClose'>) => {
    const [activeCol1, setActiveCol1] = React.useState<Category | null>(null);
    const [activeCol2, setActiveCol2] = React.useState<Category | null>(null);

    React.useEffect(() => {
        if(nestedCategories.length > 0 && !activeCol1) {
            setActiveCol1(nestedCategories[0]);
        }
    }, [nestedCategories, activeCol1]);

    const col2Categories = activeCol1?.subCategories || [];
    const col3Categories = activeCol2?.subCategories || [];

    const MenuItem = ({ category, onHover, onClick, isActive, hasSub }: {
        category: Category,
        onHover: () => void,
        onClick: () => void,
        isActive: boolean,
        hasSub: boolean,
    }) => {
        const Icon = categoryIcons[category.slug] || Dot;
        return (
             <div
                role="button"
                tabIndex={0}
                dir="ltr"
                className={cn(
                    "flex w-full items-center justify-between h-10 px-3 rounded-md cursor-pointer",
                    isActive ? "bg-muted font-semibold" : "hover:bg-muted/50"
                )}
                onMouseEnter={onHover}
                onClick={onClick}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
            >
                <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span>{category.name}</span>
                </div>
                {hasSub && <ChevronRight className="h-4 w-4" />}
            </div>
        );
    };

    return (
        <div className="flex h-[450px]" onMouseLeave={() => setActiveCol2(null)}>
            {/* Column 1 */}
            <div className="w-1/3 border-l">
                <ScrollArea className="h-full p-2">
                    <div
                        role="button"
                        tabIndex={0}
                        className="flex w-full items-center justify-start text-right h-10 px-3 text-base font-bold rounded-md cursor-pointer hover:bg-muted/50"
                        onClick={() => onSelectCategory('all')}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectCategory('all')}
                    >
                        همه دسته‌بندی‌ها
                    </div>

                    <Separator className="my-1" />
                    {nestedCategories.map(cat => (
                        <MenuItem
                            key={cat.id}
                            category={cat}
                            onHover={() => {
                                setActiveCol1(cat);
                                setActiveCol2(null);
                            }}
                            onClick={() => onSelectCategory(cat.value)}
                            isActive={activeCol1?.id === cat.id}
                            hasSub={!!cat.subCategories && cat.subCategories.length > 0}
                        />
                    ))}
                </ScrollArea>
            </div>
            {/* Column 2 */}
            <div className="w-1/3 border-l">
                <AnimatePresence>
                {activeCol1 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="h-full"
                    >
                         <ScrollArea className="h-full p-2">
                             <div
                                role="button"
                                tabIndex={0}
                                className="flex w-full items-center justify-start text-right h-10 px-3 font-semibold rounded-md cursor-pointer hover:bg-muted/50"
                                onClick={() => onSelectCategory(activeCol1.value)}
                                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectCategory(activeCol1.value)}
                            >
                                همه موارد {activeCol1.name}
                            </div>
                            <Separator className="my-1" />
                             {col2Categories.map(cat => (
                                <MenuItem
                                    key={cat.id}
                                    category={cat}
                                    onHover={() => setActiveCol2(cat)}
                                    onClick={() => onSelectCategory(cat.value)}
                                    isActive={activeCol2?.id === cat.id}
                                    hasSub={!!cat.subCategories && cat.subCategories.length > 0}
                                />
                             ))}
                        </ScrollArea>
                    </motion.div>
                )}
                </AnimatePresence>
            </div>
            {/* Column 3 */}
            <div className="w-1/3">
                 <AnimatePresence>
                    {activeCol2 && (
                       <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="h-full"
                        >
                             <ScrollArea className="h-full p-2">
                                <div
                                    role="button"
                                    tabIndex={0}
                                    className="flex w-full items-center justify-start text-right h-10 px-3 font-semibold rounded-md cursor-pointer hover:bg-muted/50"
                                    onClick={() => onSelectCategory(activeCol2.value)}
                                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectCategory(activeCol2.value)}
                                >
                                    همه موارد {activeCol2.name}
                                </div>
                                <Separator className="my-1" />
                                {col3Categories.map(cat => (
                                    <MenuItem
                                        key={cat.id}
                                        category={cat}
                                        onHover={() => {}}
                                        onClick={() => onSelectCategory(cat.value)}
                                        isActive={false}
                                        hasSub={!!cat.subCategories && cat.subCategories.length > 0}
                                    />
                                ))}
                            </ScrollArea>
                       </motion.div>
                    )}
                 </AnimatePresence>
            </div>
        </div>
    );
};

const MobileView = ({
  nestedCategories,
  onSelectCategory,
  categoryIcons,
  onClose
}: Omit<CategorySelectorProps, 'isDesktop'>) => {
    const [history, setHistory] = React.useState<Category[][]>([nestedCategories]);
    const [direction, setDirection] = React.useState(1); // 1 for forward, -1 for back
    const currentLevel = history[history.length - 1];
    
    // Find the parent category of the current level to display its name in the header
    const findParentCategory = (levels: Category[][]): Category | null => {
        if (levels.length <= 1) return null;
        const currentItems = levels[levels.length - 1];
        if (!currentItems || currentItems.length === 0) return null;
        
        const parentId = currentItems[0].parentId;
        if (!parentId) return null;

        const previousLevel = levels[levels.length - 2];
        return previousLevel.find(cat => cat.id === parentId) || null;
    };
    
    const parentCategory = findParentCategory(history);
    const parentCategoryName = parentCategory ? parentCategory.name : "همه دسته‌بندی‌ها";

    const handleSelect = (category: Category) => {
        if (category.subCategories && category.subCategories.length > 0) {
            setDirection(1);
            setHistory(prev => [...prev, category.subCategories!]);
        } else {
            onSelectCategory(category.value);
            onClose();
        }
    }

    const handleBack = () => {
        if(history.length > 1) {
            setDirection(-1);
            setHistory(prev => prev.slice(0, -1));
        } else {
            onClose();
        }
    }
    
    const handleSelectAll = () => {
        if (parentCategory) {
            onSelectCategory(parentCategory.value);
        } else {
            onSelectCategory('all');
        }
        onClose();
    };

    const slideVariants = {
        enter: (direction: number) => ({
            x: direction > 0 ? '100%' : '-100%',
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            x: direction < 0 ? '100%' : '-100%',
            opacity: 0,
        }),
    };

    return (
        <div className="flex h-full flex-col">
            <header className="flex items-center p-4 border-b">
                <Button variant="ghost" size="icon" onClick={handleBack} className="flex-shrink-0">
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex-grow text-center">
                   <SheetTitle>{parentCategoryName}</SheetTitle>
                </div>
                <div className="w-10 flex-shrink-0"></div>
            </header>
            <div className="relative flex-1 overflow-hidden">
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                        key={history.length}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
                        className="absolute inset-0"
                    >
                         <ScrollArea className="h-full">
                            <div className="p-2 space-y-1">
                                <div
                                    role="button"
                                    tabIndex={0}
                                    className="flex w-full items-center justify-start text-right h-12 px-3 text-base rounded-md cursor-pointer hover:bg-muted/50"
                                    onClick={handleSelectAll}
                                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelectAll()}
                                >
                                    همه موارد {parentCategoryName}
                                </div>
                                <Separator />
                                {currentLevel.map(cat => {
                                    const Icon = categoryIcons[cat.slug] || Dot;
                                    const hasSub = !!cat.subCategories && cat.subCategories.length > 0;
                                    return (
                                        <div
                                            key={cat.id}
                                            role="button"
                                            tabIndex={0}
                                            dir="ltr"
                                            className="flex w-full items-center justify-between h-12 px-3 text-base rounded-md cursor-pointer hover:bg-muted/50"
                                            onClick={() => handleSelect(cat)}
                                            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelect(cat)}
                                        >
                                            <div className="flex items-center gap-3">
                                                <Icon className="w-5 h-5 text-muted-foreground" />
                                                <span>{cat.name}</span>
                                            </div>
                                            {hasSub && <ChevronRight className="h-5 w-5" />}
                                        </div>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

export function CategorySelector({
  isDesktop,
  nestedCategories,
  onSelectCategory,
  onClose,
  categoryIcons,
}: CategorySelectorProps) {

  if (isDesktop) {
    return <DesktopView nestedCategories={nestedCategories} onSelectCategory={onSelectCategory} categoryIcons={categoryIcons} />
  }

  return <MobileView nestedCategories={nestedCategories} onSelectCategory={onSelectCategory} categoryIcons={categoryIcons} onClose={onClose} />
}
