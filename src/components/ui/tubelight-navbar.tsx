"use client"

import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  name: string
  url: string
  icon: LucideIcon
  onClick?: () => void
}

interface NavBarProps {
  items: NavItem[]
  className?: string
}

export function NavBar({ items, className }: NavBarProps) {
  const [activeTab, setActiveTab] = useState(items[0].name)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <div
      className={cn(
        "w-full",
        className,
      )}
    >
      <div className="flex items-center gap-0 bg-background/80 border border-border backdrop-blur-lg py-1 px-2 rounded-full shadow-lg">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.name

          const handleClick = () => {
            setActiveTab(item.name)
            if (item.onClick) {
              item.onClick()
            }
          }

          const content = (
            <div
              onClick={handleClick}
              className={cn(
                "relative cursor-pointer text-[0.5rem] font-medium px-1.5 py-1 rounded-full transition-colors",
                "text-foreground/80 hover:text-primary",
                isActive && "bg-muted text-primary",
              )}
            >
              <span className="hidden lg:inline">{item.name}</span>
              <span className="lg:hidden">
                <Icon size={12} strokeWidth={1.5} />
              </span>
              {isActive && (
                <motion.div
                  layoutId="lamp"
                  className="absolute inset-0 w-full bg-primary/5 rounded-full -z-10"
                  initial={false}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                >
                  <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-t-full">
                    <div className="absolute w-5 h-2 bg-primary/20 rounded-full blur-xs -top-0.5 -left-0.5" />
                    <div className="absolute w-4 h-2 bg-primary/20 rounded-full blur-xs -top-0.5" />
                    <div className="absolute w-2 h-2 bg-primary/20 rounded-full blur-xxs top-0 left-1" />
                  </div>
                </motion.div>
              )}
            </div>
          )

          return item.url === '#' ? (
            <div key={item.name}>
              {content}
            </div>
          ) : (
            <Link key={item.name} href={item.url}>
              {content}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
