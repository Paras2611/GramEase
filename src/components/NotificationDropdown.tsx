import { useState, useRef, useEffect } from 'react';
import { Bell, FileText, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { triggerHaptic } from '../utils/haptics';

interface Notification {
  id: string;
  type: 'status_update';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

const mockNotifications: Notification[] = [
  {
    id: 'n1',
    type: 'status_update',
    title: 'Income Certificate',
    message: 'Your request has been approved.',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    read: false,
    status: 'approved'
  },
  {
    id: 'n2',
    type: 'status_update',
    title: 'Birth Certificate',
    message: 'Your request is currently under review.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: true,
    status: 'pending'
  }
];

function formatTimeRelative(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
}

export default function NotificationDropdown() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    const nextState = !isOpen;
    if (nextState) triggerHaptic('light');
    setIsOpen(nextState);
  };

  const markAllAsRead = () => {
    triggerHaptic('success');
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    const notification = notifications.find(n => n.id === id);
    if (notification && !notification.read) {
      triggerHaptic('light');
    }
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
    setIsOpen(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending': return <Clock className="w-5 h-5 text-orange-500" />;
      default: return <FileText className="w-5 h-5 text-indigo-500" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        id="notifications-button"
        onClick={toggleDropdown}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setIsOpen(false);
        }}
        className="relative p-2 text-indigo-200 hover:text-white hover:bg-indigo-800 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-white"
        aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls="notifications-menu"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-indigo-900 animate-pulse"></span>
        )}
      </button>

      {isOpen && (
        <div 
          id="notifications-menu"
          role="menu"
          aria-labelledby="notifications-button"
          className="fixed left-4 right-4 top-[72px] sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden text-slate-900 origin-top sm:origin-top-right animate-in fade-in slide-in-from-top-2"
        >
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <h3 className="font-bold text-slate-800">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1"
                aria-label="Mark all notifications as read"
              >
                Mark all as read
              </button>
            )}
          </div>
          
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-500" role="menuitem">
                <Bell className="w-8 h-8 mx-auto mb-3 text-slate-300" />
                <p>No new notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map(notification => (
                  <button 
                    key={notification.id} 
                    role="menuitem"
                    className={`w-full text-left p-4 flex gap-4 hover:bg-slate-50 transition-colors focus:outline-none focus:bg-slate-50 focus:ring-2 focus:ring-inset focus:ring-indigo-500 ${!notification.read ? 'bg-indigo-50/50' : ''}`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="shrink-0 mt-1" aria-hidden="true">
                      {getStatusIcon(notification.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${!notification.read ? 'text-slate-900' : 'text-slate-700'}`}>
                        {notification.title}
                      </p>
                      <p className="text-sm text-slate-600 mt-0.5 line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-slate-400 mt-2 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {formatTimeRelative(notification.timestamp)}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="shrink-0 w-2 h-2 bg-indigo-500 rounded-full mt-2" aria-label="Unread"></div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="p-3 border-t border-slate-100 bg-slate-50 text-center">
            <button 
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1"
              role="menuitem"
            >
              View All History
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
