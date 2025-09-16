/**
 * Animation System - Golden Ratio Based
 * Provides consistent animations throughout the application
 */

import { ANIMATION, GOLDEN_RATIO } from './design-tokens';

// Animation durations based on golden ratio
export const ANIMATION_DURATIONS = {
  fastest: '75ms',
  faster: '100ms',
  fast: '150ms',
  normal: '200ms',
  slow: '300ms',
  slower: '500ms',
  slowest: '700ms',
} as const;

// Animation easing functions
export const ANIMATION_EASING = {
  linear: 'linear',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeInBack: 'cubic-bezier(0.36, 0, 0.66, -0.56)',
  easeOutBack: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  easeInOutBack: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
  easeInElastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  easeOutElastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  easeInOutElastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
} as const;

// Animation delays based on golden ratio
export const ANIMATION_DELAYS = {
  none: '0ms',
  fast: '50ms',
  normal: '100ms',
  slow: '200ms',
  slower: '300ms',
  slowest: '500ms',
} as const;

// Common animation presets
export const ANIMATION_PRESETS = {
  // Fade animations
  fadeIn: {
    from: { opacity: 0 },
    to: { opacity: 1 },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  fadeOut: {
    from: { opacity: 1 },
    to: { opacity: 0 },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeIn,
  },
  fadeInUp: {
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  fadeInDown: {
    from: { opacity: 0, transform: 'translateY(-20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  fadeInLeft: {
    from: { opacity: 0, transform: 'translateX(-20px)' },
    to: { opacity: 1, transform: 'translateX(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  fadeInRight: {
    from: { opacity: 0, transform: 'translateX(20px)' },
    to: { opacity: 1, transform: 'translateX(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },

  // Scale animations
  scaleIn: {
    from: { opacity: 0, transform: 'scale(0.9)' },
    to: { opacity: 1, transform: 'scale(1)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOutBack,
  },
  scaleOut: {
    from: { opacity: 1, transform: 'scale(1)' },
    to: { opacity: 0, transform: 'scale(0.9)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeInBack,
  },
  scaleUp: {
    from: { transform: 'scale(1)' },
    to: { transform: 'scale(1.05)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeOut,
  },
  scaleDown: {
    from: { transform: 'scale(1.05)' },
    to: { transform: 'scale(1)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeIn,
  },

  // Slide animations
  slideInUp: {
    from: { transform: 'translateY(100%)' },
    to: { transform: 'translateY(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  slideInDown: {
    from: { transform: 'translateY(-100%)' },
    to: { transform: 'translateY(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  slideInLeft: {
    from: { transform: 'translateX(-100%)' },
    to: { transform: 'translateX(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  slideInRight: {
    from: { transform: 'translateX(100%)' },
    to: { transform: 'translateX(0)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  slideOutUp: {
    from: { transform: 'translateY(0)' },
    to: { transform: 'translateY(-100%)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeIn,
  },
  slideOutDown: {
    from: { transform: 'translateY(0)' },
    to: { transform: 'translateY(100%)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeIn,
  },
  slideOutLeft: {
    from: { transform: 'translateX(0)' },
    to: { transform: 'translateX(-100%)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeIn,
  },
  slideOutRight: {
    from: { transform: 'translateX(0)' },
    to: { transform: 'translateX(100%)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeIn,
  },

  // Rotate animations
  rotateIn: {
    from: { opacity: 0, transform: 'rotate(-180deg)' },
    to: { opacity: 1, transform: 'rotate(0deg)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  rotateOut: {
    from: { opacity: 1, transform: 'rotate(0deg)' },
    to: { opacity: 0, transform: 'rotate(180deg)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeIn,
  },
  rotate: {
    from: { transform: 'rotate(0deg)' },
    to: { transform: 'rotate(360deg)' },
    duration: ANIMATION_DURATIONS.slow,
    easing: ANIMATION_EASING.linear,
  },

  // Bounce animations
  bounceIn: {
    from: { opacity: 0, transform: 'scale(0.3)' },
    to: { opacity: 1, transform: 'scale(1)' },
    duration: ANIMATION_DURATIONS.slower,
    easing: ANIMATION_EASING.easeOutBack,
  },
  bounceOut: {
    from: { opacity: 1, transform: 'scale(1)' },
    to: { opacity: 0, transform: 'scale(0.3)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeInBack,
  },

  // Pulse animations
  pulse: {
    from: { transform: 'scale(1)' },
    to: { transform: 'scale(1.05)' },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeInOut,
  },
  heartbeat: {
    from: { transform: 'scale(1)' },
    to: { transform: 'scale(1.1)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeInOut,
  },

  // Shake animations
  shake: {
    from: { transform: 'translateX(0)' },
    to: { transform: 'translateX(-10px)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeInOut,
  },
  wobble: {
    from: { transform: 'rotate(0deg)' },
    to: { transform: 'rotate(3deg)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeInOut,
  },

  // Loading animations
  spin: {
    from: { transform: 'rotate(0deg)' },
    to: { transform: 'rotate(360deg)' },
    duration: ANIMATION_DURATIONS.slow,
    easing: ANIMATION_EASING.linear,
  },
  ping: {
    from: { transform: 'scale(1)', opacity: 1 },
    to: { transform: 'scale(1.5)', opacity: 0 },
    duration: ANIMATION_DURATIONS.normal,
    easing: ANIMATION_EASING.easeOut,
  },
  bounce: {
    from: { transform: 'translateY(0)' },
    to: { transform: 'translateY(-25%)' },
    duration: ANIMATION_DURATIONS.fast,
    easing: ANIMATION_EASING.easeOut,
  },
} as const;

// Animation utility functions
export const animation = {
  // Create custom animation
  create: (from: any, to: any, duration: string = ANIMATION_DURATIONS.normal, easing: string = ANIMATION_EASING.easeOut) => ({
    from,
    to,
    duration,
    easing,
  }),

  // Calculate duration based on golden ratio
  calculateDuration: (baseDuration: number, multiplier: number = 1) => {
    return `${baseDuration * (GOLDEN_RATIO ** multiplier)}ms`;
  },

  // Create staggered animation
  stagger: (animations: any[], delay: number = 100) => {
    return animations.map((anim, index) => ({
      ...anim,
      delay: `${index * delay}ms`,
    }));
  },

  // Create sequence animation
  sequence: (animations: any[]) => {
    let totalDelay = 0;
    return animations.map((anim) => {
      const result = {
        ...anim,
        delay: `${totalDelay}ms`,
      };
      totalDelay += parseInt(anim.duration) || 200;
      return result;
    });
  },

  // Create loop animation
  loop: (animation: any, iterations: number = 'infinite') => ({
    ...animation,
    iterations,
  }),

  // Create reverse animation
  reverse: (animation: any) => ({
    ...animation,
    from: animation.to,
    to: animation.from,
  }),
};

// CSS keyframes generator
export const generateKeyframes = (name: string, animation: any) => {
  return `
    @keyframes ${name} {
      from {
        ${Object.entries(animation.from).map(([key, value]) => `${key}: ${value};`).join('\n        ')}
      }
      to {
        ${Object.entries(animation.to).map(([key, value]) => `${key}: ${value};`).join('\n        ')}
      }
    }
  `;
};

// Animation classes for Tailwind CSS
export const generateAnimationClasses = () => {
  const classes: Record<string, any> = {};
  
  Object.entries(ANIMATION_PRESETS).forEach(([key, preset]) => {
    classes[`animate-${key}`] = {
      animationName: key,
      animationDuration: preset.duration,
      animationTimingFunction: preset.easing,
      animationFillMode: 'both',
    };
  });
  
  return classes;
};

// Export all animation utilities
export default {
  ANIMATION_DURATIONS,
  ANIMATION_EASING,
  ANIMATION_DELAYS,
  ANIMATION_PRESETS,
  animation,
  generateKeyframes,
  generateAnimationClasses,
};
