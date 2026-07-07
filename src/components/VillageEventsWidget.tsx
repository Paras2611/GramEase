import React from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from './ToastContext';

const exportCalendarEvent = (event: { title: string; start: Date; end: Date; description: string; location: string }) => {
  const formatDate = (date: Date) => {
    return date.toISOString().replace(/-|:|\.\d+/g, '');
  };

  const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
DTSTART:${formatDate(event.start)}
DTEND:${formatDate(event.end)}
SUMMARY:${event.title}
DESCRIPTION:${event.description}
LOCATION:${event.location}
END:VEVENT
END:VCALENDAR`;

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

const upcomingEvents = [
  {
    id: 1,
    title: 'Gram Sabha Meeting',
    date: '2026-07-10',
    startTime: '10:00 AM',
    endTime: '12:00 PM',
    description: 'Discussing village development plans.',
    location: 'Village Panchayat Hall',
    start: new Date('2026-07-10T10:00:00'),
    end: new Date('2026-07-10T12:00:00'),
  },
  {
    id: 2,
    title: 'Free Health Camp',
    date: '2026-07-15',
    startTime: '09:00 AM',
    endTime: '04:00 PM',
    description: 'Free health checkup and consultation for all citizens.',
    location: 'Primary Health Center',
    start: new Date('2026-07-15T09:00:00'),
    end: new Date('2026-07-15T16:00:00'),
  },
];

export default function VillageEventsWidget() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  return (
    <div className="h-full bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 mb-6 shrink-0">
        <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl shrink-0">
          <CalendarIcon className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Upcoming Events</h2>
      </div>
      <div className="space-y-4 overflow-y-auto flex-1 pr-2">
        {upcomingEvents.map(event => (
          <div key={event.id} className="p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
            <h3 className="font-bold text-slate-800 mb-1">{event.title}</h3>
            <div className="text-sm text-slate-500 space-y-1 mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{event.date} • {event.startTime} - {event.endTime}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{event.location}</span>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                exportCalendarEvent(event);
                showToast('Event exported to calendar', 'success');
              }}
              className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Download className="w-4 h-4" />
              Export to Calendar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
