"use client"

import { useMediaQuery } from "usehooks-ts"

const MOBILE_BREAKPOINT = 768 // Corresponds to md breakpoint in Tailwind

export function useIsMobile() {
  const isMobile = useMediaQuery(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  return isMobile
}
