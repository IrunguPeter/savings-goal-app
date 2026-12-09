import { useState, useRef, useEffect, type ReactNode, Children, cloneElement, isValidElement } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../utils/cn';
import { tooltipVariants, reducedMotionVariants } from '../../utils/animations';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  className?: string;
}

const positionClasses = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const arrowClasses = {
  top: 'top-full left-1/2 -translate-x-1/2 border-t-text-primary',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-text-primary',
  left: 'left-full top-1/2 -translate-y-1/2 border-l-text-primary',
  right: 'right-full top-1/2 -translate-y-1/2 border-r-text-primary',
};

export function Tooltip({
  content,
  children,
  position = 'top',
  delay = 200,
  className,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipRect, setTooltipRect] = useState<DOMRect | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const showTooltip = () => {
    timeoutRef.current = window.setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget;
    setTooltipRect(target.getBoundingClientRect());
    showTooltip();
  };

  const handleMouseLeave = () => {
    hideTooltip();
  };

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    const target = e.currentTarget;
    setTooltipRect(target.getBoundingClientRect());
    showTooltip();
  };

  const handleBlur = () => {
    hideTooltip();
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const childArray = Children.toArray(children);
  const childElement = childArray.length === 1 && isValidElement(childArray[0])
    ? childArray[0]
    : null;

  if (!childElement) {
    return <>{children}</>;
  }

  const enhancedChild = cloneElement(childElement, {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onFocus: handleFocus,
    onBlur: handleBlur,
    'aria-describedby': isVisible ? 'tooltip-content' : undefined,
  } as Record<string, unknown>);

  if (!isVisible) return enhancedChild;

  return (
    <>
      {enhancedChild}
      <AnimatePresence>
        <motion.div
          ref={tooltipRef}
          id="tooltip-content"
          role="tooltip"
          className={cn(
            'fixed z-50 px-3 py-1.5 text-body-sm font-medium text-text-inverse bg-text-primary rounded-base shadow-elevation-2',
            'pointer-events-none',
            positionClasses[position],
            className
          )}
          variants={reducedMotion ? reducedMotionVariants.tooltip : tooltipVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          style={tooltipRect ? getTooltipPosition(tooltipRect, position) : undefined}
        >
          {content}
          <div
            className={cn(
              'absolute w-0 h-0 border-4 border-transparent',
              arrowClasses[position]
            )}
          />
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function getTooltipPosition(rect: DOMRect, position: 'top' | 'bottom' | 'left' | 'right') {
  const offset = 8;
  switch (position) {
    case 'top':
      return {
        top: rect.top - offset,
        left: rect.left + rect.width / 2,
      };
    case 'bottom':
      return {
        top: rect.bottom + offset,
        left: rect.left + rect.width / 2,
      };
    case 'left':
      return {
        top: rect.top + rect.height / 2,
        left: rect.left - offset,
      };
    case 'right':
      return {
        top: rect.top + rect.height / 2,
        left: rect.right + offset,
      };
  }
}