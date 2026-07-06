import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Settings, LogOut, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ProfileDropdownProps {
  onLogout: () => void;
}

export default function ProfileDropdown({ onLogout }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="h-8 w-8 sm:h-10 sm:w-10 text-sm sm:text-base rounded-full bg-indigo-500 border-2 border-white flex items-center justify-center font-bold text-white hover:bg-indigo-600 transition-colors focus:outline-none"
      >
        RG
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
          <div className="px-4 py-2 border-b border-slate-100 mb-2">
            <p className="text-sm font-semibold text-slate-800">Rahul Gaikwad</p>
            <p className="text-xs text-slate-500 truncate">Citizen</p>
          </div>
          
          <Link 
            to="/profile" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors w-full text-left"
          >
            <Settings className="w-4 h-4 text-slate-400" />
            {t('profileSettings')}
          </Link>
          
          <button 
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left mt-1"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            {t('Logout', 'Logout')}
          </button>
        </div>
      )}
    </div>
  );
}
