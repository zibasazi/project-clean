
'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Dot, ArrowRight } from 'lucide-react';
import type { Category } from '@/lib/constants';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { SheetTitle } from './ui/sheet';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface CategorySelectorProps {
  isDesktop: boolean;
  nestedCategories: Category[];
  onClose: () => void;
  categoryIcons: { [key: string]: React.ElementType };
  onSelect?: (category: Category) => void;
}

const DesktopView = ({
    nestedCategories,
    onClose,
    onSelect,
    categoryIcons,
}: Omit<CategorySelectorProps, 'isDesktop'>) => {
    const [activeCol1, setActiveCol1] = React.useState<Category | null>(null);
    const [activeCol2, setActiveCol2] = React.useState<Category | null>(null);
    const router = useRouter();

    React.useEffect(() => {
        if(nestedCategories.length > 0 && !activeCol1) {
            setActiveCol1(nestedCategories[0]);
        }
    }, [nestedCategories, activeCol1]);

    const col2Categories = activeCol1?.subCategories || [];
    const col3Categories = activeCol2?.subCategories || [];
    
    const handleItemClick = (category: Category) => {
        if (onSelect) {
            onSelect(category);
        } else {
            router.push(`/category/${category.slug}`);
            onClose();
        }
    }

    const handleAllClick = (category?: Category | null) => {
        if (onSelect) {
             if(category) {
                onSelect(category)
             } else {
                // If selecting "All", it should deselect any category.
                // We handle this by passing a mock category object.
                onSelect({id: 'all', name: 'همه دسته‌بندی‌ها', slug: 'all', value: 'all', label: 'همه دسته‌بندی‌ها'});
             }
        } else {
            const path = category ? `/category/${category.slug}` : `/`;
            router.push(path);
            onClose();
        }
    };


    const MenuItem = ({ category, onHover, onClick, isActive, hasSub }: {
        category: Category,
        onHover: () => void,
        onClick: (cat: Category) => void,
        isActive: boolean,
        hasSub: boolean,
    }) => {
        const Icon = categoryIcons[category.slug] || Dot;
        const Wrapper = onSelect ? 'div' : Link;
        const props = onSelect ? { onClick: () => onClick(category) } : { href: `/category/${category.slug}`, onClick: onClose };

        return (
            <Wrapper {...props}>
                <div
                    role="button"
                    tabIndex={0}
                    className={cn(
                        "flex w-full items-center justify-between h-10 px-3 rounded-md cursor-pointer",
                        isActive ? "bg-muted font-semibold" : "hover:bg-muted/50"
                    )}
                    onMouseEnter={onHover}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick(category)}
                >
                    <div className="flex items-center gap-3 overflow-hidden">
                        <Icon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        <span className="truncate">{category.name}</span>
                    </div>
                    {hasSub && <ChevronLeft className="h-4 w-4 flex-shrink-0" />}
                </div>
            </Wrapper>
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
                        onClick={() => handleAllClick(null)}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleAllClick(null)}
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
                            onClick={handleItemClick}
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
                                onClick={() => handleAllClick(activeCol1)}
                                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleAllClick(activeCol1)}
                            >
                                همه موارد {activeCol1.name}
                            </div>
                            <Separator className="my-1" />
                             {col2Categories.map(cat => (
                                <MenuItem
                                    key={cat.id}
                                    category={cat}
                                    onHover={() => setActiveCol2(cat)}
                                    onClick={handleItemClick}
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
                                    onClick={() => handleAllClick(activeCol2)}
                                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleAllClick(activeCol2)}
                                >
                                    همه موارد {activeCol2.name}
                                </div>
                                <Separator className="my-1" />
                                {col3Categories.map(cat => (
                                    <MenuItem
                                        key={cat.id}
                                        category={cat}
                                        onHover={() => {}}
                                        onClick={handleItemClick}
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
  onClose,
  onSelect,
  categoryIcons,
}: Omit<CategorySelectorProps, 'isDesktop'>) => {
    const [history, setHistory] = React.useState<Category[][]>([nestedCategories]);
    const [direction, setDirection] = React.useState(1); // 1 for forward, -1 for back
    const router = useRouter();

    const currentLevel = history[history.length - 1];
    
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
             if (onSelect) {
                onSelect(category);
            } else {
                router.push(`/category/${category.slug}`);
                onClose();
            }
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
            if(onSelect) {
                onSelect(parentCategory);
            } else {
                 router.push(`/category/${parentCategory.slug}`);
                 onClose();
            }
        } else {
           if (!onSelect) {
                router.push('/');
                onClose();
           } else {
               if(onSelect) {
                  onSelect({id: 'all', name: 'همه دسته‌بندی‌ها', slug: 'all', value: 'all', label: 'همه دسته‌بندی‌ها'});
               }
           }
        }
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
                    <ArrowRight className="w-5 h-5" />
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
                                    className="flex w-full items-center text-right h-12 px-3 text-base rounded-md cursor-pointer hover:bg-muted/50"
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
                                            className="flex w-full items-center justify-between h-12 px-3 text-base rounded-md cursor-pointer hover:bg-muted/50"
                                            onClick={() => handleSelect(cat)}
                                            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelect(cat)}
                                        >
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <Icon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                                                <span className="truncate">{cat.name}</span>
                                            </div>
                                            {hasSub && <ChevronLeft className="h-5 w-5 flex-shrink-0" />}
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
  onSelect,
  onClose,
  categoryIcons,
}: CategorySelectorProps) {

  if (isDesktop) {
    return <DesktopView nestedCategories={nestedCategories} onSelect={onSelect} onClose={onClose} categoryIcons={categoryIcons} />
  }

  return <MobileView nestedCategories={nestedCategories} onSelect={onSelect} onClose={onClose} categoryIcons={categoryIcons} />
}
