
"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useOnClickOutside } from "usehooks-ts";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface Tab {
  title: string;
  icon: LucideIcon;
  type?: never;
}

interface Separator {
  type: "separator";
  title?: never;
  icon?: never;
}

type TabItem = Tab | Separator;

interface ExpandableTabsProps {
  tabs: TabItem[];
  className?: string;
  activeColor?: string;
  onChange?: (index: number | null) => void;
}

const transition = { type: "spring", bounce: 0.1, duration: 0.4 };

export function ExpandableTabs({
  tabs,
  className,
  activeColor = "text-primary",
  onChange,
}: ExpandableTabsProps) {
  const [selected, setSelected] = React.useState<number | null>(0);
  const outsideClickRef = React.useRef(null);

  useOnClickOutside(outsideClickRef, () => {
    // Keep tab selected
  });
  
  React.useEffect(() => {
     if(onChange) {
         onChange(selected);
     }
  }, [selected, onChange]);

  const handleSelect = (index: number) => {
    setSelected(index);
  };

  const Separator = () => (
    <div className="mx-1 h-[24px] w-[1.2px] bg-border" aria-hidden="true" />
  );

  return (
    <div
      ref={outsideClickRef}
      className={cn(
        "flex flex-wrap items-center justify-center gap-2 p-2",
        className
      )}
    >
      {tabs.map((tab, index) => {
        if (tab.type === "separator") {
          return <Separator key={`separator-${index}`} />;
        }

        const Icon = tab.icon;
        const isSelected = selected === index;

        return (
          <div
            key={tab.title}
            onClick={() => handleSelect(index)}
            className={cn(
              "relative cursor-pointer flex flex-col items-center justify-center gap-1 w-20 h-20 rounded-lg p-2 transition-colors",
              isSelected ? activeColor : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            <Icon className="w-7 h-7" />
            <span className="text-xs font-medium text-center">{tab.title}</span>
            {isSelected && (
              <motion.div
                layoutId="expandable-tabs-highlight"
                className="absolute inset-0 rounded-lg bg-muted -z-10"
                transition={transition}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
