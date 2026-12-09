import { useEffect } from 'react';
import { ToastProvider } from './components/ui/Toast';
import { Dashboard } from './components/Dashboard';
import { useTheme } from './hooks/useTheme';
import { pageVariants } from './utils/animations';
import { motion } from 'motion/react';

function AppContent() {
  const { resolvedTheme, mounted } = useTheme('system');

  // Apply theme on mount
  useEffect(() => {
    if (mounted) {
      const root = document.documentElement;
      if (resolvedTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [resolvedTheme, mounted]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={pageVariants}
      className="min-h-screen"
    >
      <Dashboard />
    </motion.div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}