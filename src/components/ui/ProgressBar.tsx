import { motion } from 'motion/react';
import { cn } from '../../utils/cn';
import { progressVariants } from '../../utils/animations';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ProgressBarProps {
  value: number;
  max?: number;
  height?: number;
  showLabel?: boolean;
  label?: string;
  color?: 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'custom';
  customColor?: string;
  animated?: boolean;
  className?: string;
  'aria-label'?: string;
}

export function ProgressBar({
  value,
  max = 100,
  height = 6,
  showLabel = false,
  label,
  color = 'secondary',
  customColor,
  animated = true,
  className,
  'aria-label': ariaLabel,
}: ProgressBarProps) {
  const reducedMotion = useReducedMotion();
  const progress = Math.min(Math.max((value / max) * 100, 0), 100);

  const colorClasses = {
    primary: 'bg-primary',
    secondary: 'bg-secondary',
    tertiary: 'bg-tertiary',
    destructive: 'bg-destructive',
    custom: customColor ? `bg-[${customColor}]` : 'bg-secondary',
  };

  return (
    <div className={cn('w-full', className)} role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label={ariaLabel}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-body-sm font-medium text-text-secondary">{label || 'Progress'}</span>
          <span className="text-body-sm font-mono tabular-nums text-text-primary">{Math.round(progress)}%</span>
        </div>
      )}
      <div className={cn('progress-bar relative overflow-hidden', `h-[${height}px]`)} style={{ backgroundColor: 'var(--color-surface-elevated)' }}>
        {animated && !reducedMotion ? (
          <motion.div
            className={cn('progress-bar-fill', colorClasses[color])}
            style={{ transformOrigin: 'left' }}
            variants={progressVariants}
            initial="initial"
            animate="animate"
            custom={progress}
          />
        ) : (
          <div
            className={cn('progress-bar-fill', colorClasses[color])}
            style={{
              transformOrigin: 'left',
              transform: `scaleX(${progress / 100})`,
            }}
          />
        )}
      </div>
    </div>
  );
}

interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  showValue?: boolean;
  color?: 'primary' | 'secondary' | 'tertiary' | 'destructive';
  className?: string;
  'aria-label'?: string;
}

export function CircularProgress({
  value,
  max = 100,
  size = 80,
  strokeWidth = 6,
  showValue = true,
  color = 'secondary',
  className,
  'aria-label': ariaLabel,
}: CircularProgressProps) {
  const reducedMotion = useReducedMotion();
  const progress = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const colorClasses = {
    primary: 'stroke-primary',
    secondary: 'stroke-secondary',
    tertiary: 'stroke-tertiary',
    destructive: 'stroke-destructive',
  };

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label={ariaLabel}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          className="text-border dark:text-border"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="none"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <motion.circle
          className={cn('transition-all duration-1000 ease-out', colorClasses[color])}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={reducedMotion ? offset : circumference}
          strokeLinecap="round"
          fill="none"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          animate={{ strokeDashoffset: reducedMotion ? offset : offset }}
          transition={reducedMotion ? { duration: 0.01 } : { duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
        />
      </svg>
      {showValue && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-currency-md font-mono tabular-nums text-text-primary">
            {Math.round(progress)}%
          </span>
        </div>
      )}
    </div>
  );
}