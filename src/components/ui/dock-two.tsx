
import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"
import Link from 'next/link';

interface DockProps {
  className?: string
  items: {
    icon: LucideIcon
    label: string
    onClick?: () => void
    href?: string
  }[]
}

interface DockIconButtonProps {
  icon: LucideIcon
  label: string
  onClick?: () => void
  href?: string
  className?: string
}

const floatingAnimation = {
  initial: { y: 0 },
  animate: {
    y: [-2, 2, -2],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
}

const DockIconButton = React.forwardRef<HTMLButtonElement, DockIconButtonProps>(
  ({ icon: Icon, label, onClick, href, className }, ref) => {
    
    const ButtonContent = (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className={cn(
          "relative group p-3 rounded-lg flex flex-col items-center gap-1",
          "hover:bg-secondary/80 transition-colors",
          className
        )}
      >
        <Icon className="w-6 h-6 text-foreground/90" />
        <span className="text-xs font-medium text-foreground/80">
          {label}
        </span>
      </motion.button>
    );

    if (href) {
      return <Link href={href}>{ButtonContent}</Link>;
    }

    return ButtonContent;
  }
)
DockIconButton.displayName = "DockIconButton"

const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  ({ items, className }, ref) => {
    
    // Custom logic to handle links for specific labels
    const getHref = (label: string): string | undefined => {
        if (label === 'چت') return '/chat';
        if (label === 'پروفایل') return '/profile';
        return undefined;
    }

    return (
      <div ref={ref} className={cn("flex items-center justify-center p-2", className)}>
        <motion.div
          initial="initial"
          animate="animate"
          variants={floatingAnimation}
          className={cn(
            "flex items-end gap-2 p-2 rounded-2xl",
            "backdrop-blur-lg border shadow-lg",
            "bg-background/80 border-border",
            "hover:shadow-xl transition-shadow duration-300"
          )}
        >
          {items.map((item) => (
            <DockIconButton 
              key={item.label} 
              {...item}
              href={getHref(item.label)}
              className={item.label === 'افزودن' ? 'scale-110 -translate-y-2 bg-primary/20 hover:bg-primary/30' : ''}
            />
          ))}
        </motion.div>
      </div>
    )
  }
)
Dock.displayName = "Dock"

export { Dock }
