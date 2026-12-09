import { createContext, useContext, useState, useCallback, type ReactNode, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { toastVariants } from '../../utils/animations';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Button } from './Button';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toast: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

const toastIcons: Record<ToastType, ReactNode> = {
  success: <CheckCircle className="w-5 h-5 text-tertiary" />,
  error: <AlertCircle className="w-5 h-5 text-destructive" />,
  warning: <AlertTriangle className="w-5 h-5 text-secondary" />,
  info: <Info className="w-5 h-5 text-primary" />,
};

const toastBgClasses: Record<ToastType, string> = {
  success: 'bg-tertiary-light dark:bg-tertiary-light/20 border-tertiary/30',
  error: 'bg-destructive-light dark:bg-destructive-light/20 border-destructive/30',
  warning: 'bg-secondary-light dark:bg-secondary-light/20 border-secondary/30',
  info: 'bg-primary-light dark:bg-primary-light/20 border-primary/30',
};

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (toast.duration !== 0) {
      const timer = setTimeout(() => onDismiss(toast.id), toast.duration || 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  return (
    <motion.div
      className={cn(
        'flex items-start gap-3 p-4 rounded-card border shadow-elevation-2',
        toastBgClasses[toast.type]
      )}
      variants={reducedMotion ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : toastVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="flex-shrink-0 mt-0.5">{toastIcons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-body-md font-medium text-text-primary">{toast.title}</p>
        {toast.description && (
          <p className="mt-1 text-body-sm text-text-secondary">{toast.description}</p>
        )}
        {toast.action && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2"
            onClick={() => {
              toast.action!.onClick();
              onDismiss(toast.id);
            }}
          >
            {toast.action.label}
          </Button>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="text-text-muted hover:text-text-primary flex-shrink-0"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss toast"
      >
        <X className="w-4 h-4" />
      </Button>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((newToast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const toastWithId = { ...newToast, id };
    setToasts(prev => [...prev, toastWithId]);
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss, dismissAll }}>
      {children}
      <AnimatePresence>
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-1rem)] pointer-events-none">
          {toasts.map(t => (
            <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
          ))}
        </div>
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

// Helper functions
export function useToastHelpers() {
  const { toast, dismiss, dismissAll } = useToast();

  const success = useCallback((title: string, description?: string, options?: { duration?: number; action?: Toast['action'] }) => {
    return toast({ type: 'success', title, description, ...options });
  }, [toast]);

  const error = useCallback((title: string, description?: string, options?: { duration?: number; action?: Toast['action'] }) => {
    return toast({ type: 'error', title, description, ...options });
  }, [toast]);

  const warning = useCallback((title: string, description?: string, options?: { duration?: number; action?: Toast['action'] }) => {
    return toast({ type: 'warning', title, description, ...options });
  }, [toast]);

  const info = useCallback((title: string, description?: string, options?: { duration?: number; action?: Toast['action'] }) => {
    return toast({ type: 'info', title, description, ...options });
  }, [toast]);

  return { toast, dismiss, dismissAll, success, error, warning, info };
}