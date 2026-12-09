import { type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { modalVariants, overlayVariants, reducedMotionVariants } from '../../utils/animations';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-4xl',
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  className,
}: ModalProps) {
  const reducedMotion = useReducedMotion();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby={title ? 'modal-title' : undefined} aria-describedby={description ? 'modal-description' : undefined}>
        <motion.div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          variants={reducedMotion ? reducedMotionVariants.modal : overlayVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={closeOnOverlayClick ? onClose : undefined}
          aria-hidden="true"
        />
        <motion.div
          className={cn(
            'relative w-full bg-surface rounded-xl shadow-elevation-3',
            sizeClasses[size],
            'max-h-[90vh] overflow-y-auto',
            className
          )}
          variants={reducedMotion ? reducedMotionVariants.modal : modalVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          role="document"
        >
          {(title || showCloseButton) && (
            <div className="flex items-start justify-between p-5 border-b border-border">
              <div className="flex-1 pr-4">
                {title && (
                  <h2 id="modal-title" className="text-headline-sm text-text-primary">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id="modal-description" className="mt-1 text-body-md text-text-secondary">
                    {description}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="text-text-muted hover:text-text-primary"
                >
                  <X className="w-5 h-5" />
                </Button>
              )}
            </div>
          )}
          <div className="p-5">
            {children}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Sheet({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
}: SheetProps) {
  const reducedMotion = useReducedMotion();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex flex-col">
        <motion.div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          variants={reducedMotion ? reducedMotionVariants.modal : overlayVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={onClose}
          aria-hidden="true"
        />
        <motion.div
          className={cn(
            'relative w-full max-w-md mx-auto mt-auto bg-surface rounded-t-2xl shadow-elevation-3',
            className
          )}
          variants={reducedMotion ? reducedMotionVariants.modal : modalVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'sheet-title' : undefined}
          aria-describedby={description ? 'sheet-description' : undefined}
        >
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-8 h-1 bg-border rounded-full" />
          <div className="p-5 pb-8">
            {(title || description) && (
              <div className="mb-4">
                {title && (
                  <h2 id="sheet-title" className="text-headline-sm text-text-primary">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id="sheet-description" className="mt-1 text-body-md text-text-secondary">
                    {description}
                  </p>
                )}
              </div>
            )}
            {children}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive';
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
  isLoading = false,
  size = 'md',
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size={size}>
      <p className="text-body-md text-text-secondary mb-6">{description}</p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose} disabled={isLoading}>
          {cancelText}
        </Button>
        <Button variant={variant === 'destructive' ? 'destructive' : 'primary'} onClick={onConfirm} isLoading={isLoading}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}