'use client';

import { useState, useEffect, useCallback } from 'react';
import { BREAKPOINTS } from '../constants/tokens';

/**
 * Breakpoint labels returned by the hook.
 * @typedef {'mobile' | 'tablet' | 'desktop'} Breakpoint
 */

/**
 * Result object returned by useMediaQuery.
 * @typedef {object} MediaQueryResult
 * @property {Breakpoint} breakpoint - Current breakpoint label
 * @property {boolean} isMobile - True if viewport width is below mobile breakpoint
 * @property {boolean} isTablet - True if viewport width is between mobile and tablet breakpoints
 * @property {boolean} isDesktop - True if viewport width is at or above tablet breakpoint
 * @property {number} width - Current window inner width
 */

/**
 * Determines the current breakpoint based on window width.
 *
 * @param {number} width - The current window inner width
 * @returns {Breakpoint} The current breakpoint label
 */
const getBreakpoint = (width) => {
  if (width >= BREAKPOINTS.tablet) {
    return 'desktop';
  }
  if (width >= BREAKPOINTS.mobile) {
    return 'tablet';
  }
  return 'mobile';
};

/**
 * Custom React hook for responsive breakpoint detection.
 * Returns current breakpoint (mobile/tablet/desktop) based on Canon India design token breakpoints.
 * Uses window.matchMedia for efficient listener management.
 *
 * @returns {MediaQueryResult} Object containing breakpoint info and boolean flags
 */
const useMediaQuery = () => {
  const [state, setState] = useState(() => {
    if (typeof window === 'undefined') {
      return {
        breakpoint: 'desktop',
        isMobile: false,
        isTablet: false,
        isDesktop: true,
        width: BREAKPOINTS.desktop,
      };
    }

    const width = window.innerWidth;
    const breakpoint = getBreakpoint(width);

    return {
      breakpoint,
      isMobile: breakpoint === 'mobile',
      isTablet: breakpoint === 'tablet',
      isDesktop: breakpoint === 'desktop',
      width,
    };
  });

  const updateState = useCallback((width) => {
    const breakpoint = getBreakpoint(width);

    setState((prev) => {
      if (prev.breakpoint === breakpoint && prev.width === width) {
        return prev;
      }

      return {
        breakpoint,
        isMobile: breakpoint === 'mobile',
        isTablet: breakpoint === 'tablet',
        isDesktop: breakpoint === 'desktop',
        width,
      };
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const mobileQuery = window.matchMedia(`(max-width: ${BREAKPOINTS.mobile - 1}px)`);
    const tabletQuery = window.matchMedia(`(min-width: ${BREAKPOINTS.mobile}px) and (max-width: ${BREAKPOINTS.tablet - 1}px)`);
    const desktopQuery = window.matchMedia(`(min-width: ${BREAKPOINTS.tablet}px)`);

    const handleChange = () => {
      updateState(window.innerWidth);
    };

    // Set initial state
    updateState(window.innerWidth);

    // Use addEventListener for modern browsers
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', handleChange);
      tabletQuery.addEventListener('change', handleChange);
      desktopQuery.addEventListener('change', handleChange);
    } else {
      // Fallback for older browsers
      mobileQuery.addListener(handleChange);
      tabletQuery.addListener(handleChange);
      desktopQuery.addListener(handleChange);
    }

    return () => {
      if (mobileQuery.removeEventListener) {
        mobileQuery.removeEventListener('change', handleChange);
        tabletQuery.removeEventListener('change', handleChange);
        desktopQuery.removeEventListener('change', handleChange);
      } else {
        mobileQuery.removeListener(handleChange);
        tabletQuery.removeListener(handleChange);
        desktopQuery.removeListener(handleChange);
      }
    };
  }, [updateState]);

  return state;
};

export default useMediaQuery;