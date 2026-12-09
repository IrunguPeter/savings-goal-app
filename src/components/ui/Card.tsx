import { type HTMLAttributes, forwardRef } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';
import { cardVariants } from '../../utils/animations';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined' | 'glass';
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

const variantClasses = {
  default: 'surface',
  elevated: 'surface-elevated',
  outlined: 'bg-transparent border-2 border-border',
  glass: 'glass dark:glass-dark',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = 'default', interactive = false, padding = 'md', className, ...props }, ref) => {
    const reducedMotion = useReducedMotion();

    const baseClass = cn(
      'rounded-card',
      variantClasses[variant],
      paddingClasses[padding],
      interactive && 'cursor-pointer surface-hover',
      className
    );

    if (reducedMotion || !interactive) {
      return (
        <div ref={ref} className={baseClass} {...props}>
          {children}
        </div>
      );
    }

    return (
      <motion.div
        ref={ref}
        className={baseClass}
        variants={cardVariants}
        initial="initial"
        animate="initial"
        whileHover="hover"
        whileTap="tap"
        {...(props as Record<string, unknown>)}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('mb-4', className)} {...props}>
      {children}
    </div>
  )
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ children, className, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-headline-sm text-text-primary', className)} {...props}>
      {children}
    </h3>
  )
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ children, className, ...props }, ref) => (
    <p ref={ref} className={cn('mt-1 text-body-md text-text-secondary', className)} {...props}>
      {children}
    </p>
  )
);
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('', className)} {...props}>
      {children}
    </div>
  )
);
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('mt-4 flex items-center gap-3', className)} {...props}>
      {children}
    </div>
  )
);
CardFooter.displayName = 'CardFooter';