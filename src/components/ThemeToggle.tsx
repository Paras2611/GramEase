import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

export default function ThemeToggle({ variant = 'navbar' }: { variant?: 'navbar' | 'light' }) {
  // Default theme is always light (white) unless user explicitly chose 'dark'
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = () => {
    triggerHaptic('light');
    const newDark = !isDark;
    setIsDark(newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
  };

  const baseClass =
    variant === 'light'
      ? 'px-3 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center gap-1.5 text-xs font-bold'
      : 'px-3 py-2 rounded-xl bg-indigo-900/80 text-white hover:bg-indigo-800 border border-indigo-700 transition-all focus:outline-none focus:ring-2 focus:ring-white flex items-center gap-1.5 text-xs font-bold';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={baseClass}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}
