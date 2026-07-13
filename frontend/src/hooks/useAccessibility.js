'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createFocusTrap, getFocusableElements, getVisuallyHiddenStyle } from '../utils/accessibility';

/**
 * Custom React hook providing accessibility helpers.
 *
 * Features:
 * - announceToScreenReader: Announces messages via ARIA live regions
 * - trapFocus: Creates and manages focus traps for modals/dialogs
 * - Keyboard navigation utilities for tables and chart components
 *
 * @returns {object} Accessibility helper functions and state
 */
const useAccessibility = () => {
  const liveRegionRef = useRef(null);
  const focusTrapRef = useRef(null);
  const [announcement, setAnnouncement] = useState('');

  /**
   * Creates the ARIA live region element if it does not already exist.
   * The live region is appended to document.body and is visually hidden.
   */
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    let liveRegion = document.getElementById('a11y-live-region');

    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = 'a11y-live-region';
      liveRegion.setAttribute('role', 'status');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');

      const styles = getVisuallyHiddenStyle();
      Object.assign(liveRegion.style, styles);

      document.body.appendChild(liveRegion);
    }

    liveRegionRef.current = liveRegion;

    return () => {
      // Cleanup: deactivate any active focus trap
      if (focusTrapRef.current) {
        focusTrapRef.current.deactivate();
        focusTrapRef.current = null;
      }
    };
  }, []);

  /**
   * Announces a message to screen readers via the ARIA live region.
   * Clears the previous announcement first to ensure repeated identical
   * messages are still announced.
   *
   * @param {string} message - The message to announce
   * @param {object} [options] - Options
   * @param {string} [options.priority='polite'] - ARIA live priority ('polite' or 'assertive')
   */
  const announceToScreenReader = useCallback((message, options = {}) => {
    const { priority = 'polite' } = options;

    if (!message || typeof message !== 'string') {
      return;
    }

    const liveRegion = liveRegionRef.current;

    if (!liveRegion) {
      return;
    }

    liveRegion.setAttribute('aria-live', priority);

    // Clear first to ensure repeated messages are announced
    liveRegion.textContent = '';

    // Use a small delay so the DOM mutation is detected by assistive technology
    requestAnimationFrame(() => {
      liveRegion.textContent = message;
      setAnnouncement(message);
    });
  }, []);

  /**
   * Activates a focus trap within the specified container element.
   * Deactivates any previously active focus trap before activating the new one.
   *
   * @param {HTMLElement} containerElement - The container DOM element to trap focus within
   * @param {object} [options] - Focus trap options
   * @param {boolean} [options.initialFocus=true] - Whether to focus the first focusable element on activation
   * @param {boolean} [options.returnFocus=true] - Whether to return focus on deactivation
   */
  const trapFocus = useCallback((containerElement, options = {}) => {
    if (!containerElement || typeof containerElement.querySelectorAll !== 'function') {
      return;
    }

    // Deactivate any existing focus trap
    if (focusTrapRef.current) {
      focusTrapRef.current.deactivate();
      focusTrapRef.current = null;
    }

    const trap = createFocusTrap(containerElement, options);
    trap.activate();
    focusTrapRef.current = trap;
  }, []);

  /**
   * Deactivates the currently active focus trap, if any.
   */
  const releaseFocusTrap = useCallback(() => {
    if (focusTrapRef.current) {
      focusTrapRef.current.deactivate();
      focusTrapRef.current = null;
    }
  }, []);

  /**
   * Handles keyboard navigation for table components.
   * Supports arrow key navigation between rows and cells.
   *
   * @param {KeyboardEvent} event - The keyboard event
   * @param {object} options - Navigation options
   * @param {number} options.rowCount - Total number of rows
   * @param {number} options.columnCount - Total number of columns
   * @param {number} options.currentRow - Current row index
   * @param {number} options.currentColumn - Current column index
   * @param {function} options.onNavigate - Callback invoked with { row, column } when navigation occurs
   * @param {function} [options.onSelect] - Callback invoked when Enter or Space is pressed on a cell
   */
  const handleTableKeyDown = useCallback((event, options = {}) => {
    const {
      rowCount = 0,
      columnCount = 0,
      currentRow = 0,
      currentColumn = 0,
      onNavigate,
      onSelect,
    } = options;

    if (!onNavigate || typeof onNavigate !== 'function') {
      return;
    }

    let nextRow = currentRow;
    let nextColumn = currentColumn;
    let handled = false;

    switch (event.key) {
    case 'ArrowUp':
      if (currentRow > 0) {
        nextRow = currentRow - 1;
        handled = true;
      }
      break;
    case 'ArrowDown':
      if (currentRow < rowCount - 1) {
        nextRow = currentRow + 1;
        handled = true;
      }
      break;
    case 'ArrowLeft':
      if (currentColumn > 0) {
        nextColumn = currentColumn - 1;
        handled = true;
      }
      break;
    case 'ArrowRight':
      if (currentColumn < columnCount - 1) {
        nextColumn = currentColumn + 1;
        handled = true;
      }
      break;
    case 'Home':
      if (event.ctrlKey) {
        nextRow = 0;
        nextColumn = 0;
      } else {
        nextColumn = 0;
      }
      handled = true;
      break;
    case 'End':
      if (event.ctrlKey) {
        nextRow = rowCount > 0 ? rowCount - 1 : 0;
        nextColumn = columnCount > 0 ? columnCount - 1 : 0;
      } else {
        nextColumn = columnCount > 0 ? columnCount - 1 : 0;
      }
      handled = true;
      break;
    case 'Enter':
    case ' ':
      if (onSelect && typeof onSelect === 'function') {
        event.preventDefault();
        onSelect({ row: currentRow, column: currentColumn });
      }
      return;
    default:
      return;
    }

    if (handled) {
      event.preventDefault();
      onNavigate({ row: nextRow, column: nextColumn });
    }
  }, []);

  /**
   * Handles keyboard navigation for chart components.
   * Supports left/right arrow keys to navigate between data points,
   * and Home/End to jump to first/last data point.
   *
   * @param {KeyboardEvent} event - The keyboard event
   * @param {object} options - Navigation options
   * @param {number} options.itemCount - Total number of data points
   * @param {number} options.currentIndex - Current data point index
   * @param {function} options.onNavigate - Callback invoked with the new index when navigation occurs
   * @param {function} [options.onSelect] - Callback invoked with the current index when Enter or Space is pressed
   */
  const handleChartKeyDown = useCallback((event, options = {}) => {
    const {
      itemCount = 0,
      currentIndex = 0,
      onNavigate,
      onSelect,
    } = options;

    if (!onNavigate || typeof onNavigate !== 'function') {
      return;
    }

    if (itemCount === 0) {
      return;
    }

    let nextIndex = currentIndex;
    let handled = false;

    switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      if (currentIndex > 0) {
        nextIndex = currentIndex - 1;
        handled = true;
      }
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      if (currentIndex < itemCount - 1) {
        nextIndex = currentIndex + 1;
        handled = true;
      }
      break;
    case 'Home':
      nextIndex = 0;
      handled = true;
      break;
    case 'End':
      nextIndex = itemCount - 1;
      handled = true;
      break;
    case 'Enter':
    case ' ':
      if (onSelect && typeof onSelect === 'function') {
        event.preventDefault();
        onSelect(currentIndex);
      }
      return;
    default:
      return;
    }

    if (handled) {
      event.preventDefault();
      onNavigate(nextIndex);
    }
  }, []);

  /**
   * Returns ARIA attributes for a table cell based on its position and selection state.
   *
   * @param {object} options - Cell options
   * @param {number} options.row - Row index
   * @param {number} options.column - Column index
   * @param {boolean} [options.isSelected=false] - Whether the cell is currently selected/focused
   * @param {string} [options.label=''] - Accessible label for the cell
   * @returns {object} Object containing ARIA attributes for the cell
   */
  const getTableCellAriaProps = useCallback((options = {}) => {
    const {
      row = 0,
      column = 0,
      isSelected = false,
      label = '',
    } = options;

    const props = {
      role: 'gridcell',
      tabIndex: isSelected ? 0 : -1,
      'aria-rowindex': row + 1,
      'aria-colindex': column + 1,
    };

    if (isSelected) {
      props['aria-selected'] = true;
    }

    if (label) {
      props['aria-label'] = label;
    }

    return props;
  }, []);

  /**
   * Returns ARIA attributes for a chart data point based on its position and selection state.
   *
   * @param {object} options - Data point options
   * @param {number} options.index - Data point index
   * @param {number} options.total - Total number of data points
   * @param {boolean} [options.isSelected=false] - Whether the data point is currently selected/focused
   * @param {string} [options.label=''] - Accessible label for the data point
   * @returns {object} Object containing ARIA attributes for the data point
   */
  const getChartDataPointAriaProps = useCallback((options = {}) => {
    const {
      index = 0,
      total = 0,
      isSelected = false,
      label = '',
    } = options;

    const props = {
      role: 'img',
      tabIndex: isSelected ? 0 : -1,
      'aria-roledescription': 'data point',
      'aria-setsize': total,
      'aria-posinset': index + 1,
    };

    if (isSelected) {
      props['aria-selected'] = true;
    }

    if (label) {
      props['aria-label'] = label;
    }

    return props;
  }, []);

  return {
    announcement,
    announceToScreenReader,
    trapFocus,
    releaseFocusTrap,
    handleTableKeyDown,
    handleChartKeyDown,
    getTableCellAriaProps,
    getChartDataPointAriaProps,
  };
};

export default useAccessibility;