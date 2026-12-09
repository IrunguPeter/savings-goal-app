import { useState, useEffect, useCallback } from 'react';

export type Theme = 'light' | 'dark' | 'system';

export function useTheme(initialTheme: Theme = 'system') {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('theme');
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : initialTheme;
  });
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = useState(false);

  // Determine the actual theme to apply
  const getResolvedTheme = useCallback((themeValue: Theme): 'light' | 'dark' => {
    if (themeValue === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return themeValue;
  }, []);

  // Apply theme to document
  const applyTheme = useCallback((themeValue: 'light' | 'dark') => {
    const root = document.documentElement;
    if (themeValue === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setResolvedTheme(themeValue);
  }, []);

  // Initialize on mount
  useEffect(() => {
    setMounted(true);
    const resolved = getResolvedTheme(theme);
    applyTheme(resolved);
  }, [theme, getResolvedTheme, applyTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (!mounted) return;
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (theme === 'system') {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, applyTheme, mounted]);

  // Update theme
  const updateTheme = useCallback((newTheme: Theme) => {
    setTheme(newTheme);
    const resolved = getResolvedTheme(newTheme);
    applyTheme(resolved);
    localStorage.setItem('theme', newTheme);
  }, [getResolvedTheme, applyTheme]);

  return {
    theme,
    resolvedTheme,
    setTheme: updateTheme,
    mounted,
  };
}