import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Wallet, AlertTriangle, Download, Calendar, UploadCloud, GripHorizontal, EyeOff, Pin, PinOff, Eye, Check, Edit2, Maximize2 } from 'lucide-react';
import { motion } from 'motion/react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Skeleton from './Skeleton';
import { useToast } from './ToastContext';
import FileComplaintModal from './FileComplaintModal';
import EmergencyAlertModal from './EmergencyAlertModal';
import VillageEventsWidget from './VillageEventsWidget';

interface Widget {
  id: string;
  type: 'service' | 'action' | 'tracker';
  visible: boolean;
  pinned: boolean;
  size: 1 | 2 | 3;
}

const defaultWidgets: Widget[] = [
  { id: 'certificates', type: 'service', visible: true, pinned: false, size: 1 },
  { id: 'payTaxes', type: 'service', visible: true, pinned: false, size: 1 },
  { id: 'complaints', type: 'service', visible: true, pinned: false, size: 1 },
  { id: 'downloadTaxBill', type: 'action', visible: true, pinned: false, size: 1 },
  { id: 'gramSabhaAgenda', type: 'action', visible: true, pinned: false, size: 1 },
  { id: 'uploadDocs', type: 'action', visible: true, pinned: false, size: 1 },
  { id: 'appTracker', type: 'tracker', visible: true, pinned: false, size: 1 },
  { id: 'villageEvents', type: 'tracker', visible: true, pinned: false, size: 2 },
];

interface SortableWidgetProps {
  key?: React.Key;
  widget: Widget;
  isEditing: boolean;
  onToggleVisibility: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleSize: (id: string) => void;
  children: React.ReactNode;
}

function SortableWidget({ widget, isEditing, onToggleVisibility, onTogglePin, onToggleSize, children }: SortableWidgetProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id, disabled: !isEditing });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : (widget.visible ? 1 : 0.5),
  };

  const spanClass = widget.size === 3 ? 'md:col-span-3' : widget.size === 2 ? 'md:col-span-2' : 'col-span-1';

  return (
    <div ref={setNodeRef} style={style} className={`relative group ${!widget.visible && !isEditing ? 'hidden' : ''} ${widget.pinned ? 'order-first' : ''} ${spanClass}`}>
      {isEditing && (
        <div className="absolute -top-3 -right-3 z-20 flex gap-1 bg-white p-1 rounded-lg shadow-md border border-slate-200">
          <button
            onClick={() => onToggleSize(widget.id)}
            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 font-bold text-xs leading-4 flex items-center justify-center w-7 h-7"
            title="Resize widget"
          >
            {widget.size}x
          </button>
          <button
            onClick={() => onTogglePin(widget.id)}
            className={`p-1.5 rounded-md hover:bg-slate-100 ${widget.pinned ? 'text-orange-500' : 'text-slate-400'}`}
            title={widget.pinned ? "Unpin" : "Pin to top"}
          >
            {widget.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onToggleVisibility(widget.id)}
            className={`p-1.5 rounded-md hover:bg-slate-100 ${widget.visible ? 'text-slate-600' : 'text-red-500'}`}
            title={widget.visible ? "Hide widget" : "Show widget"}
          >
            {widget.visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <div {...attributes} {...listeners} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 cursor-grab active:cursor-grabbing">
            <GripHorizontal className="w-4 h-4" />
          </div>
        </div>
      )}
      <div className={isEditing ? 'pointer-events-none h-full' : 'h-full'}>
        {children}
      </div>
    </div>
  );
}

export default function CitizenDashboard({ isLoading }: { isLoading: boolean }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [widgets, setWidgets] = useState<Widget[]>(() => {
    const saved = localStorage.getItem('dashboardWidgets');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Widget[];
        // Merge missing widgets from defaultWidgets
        const missingWidgets = defaultWidgets.filter(dw => !parsed.some(pw => pw.id === dw.id));
        return [...parsed.map((w: any) => ({ ...w, size: w.size || 1 })), ...missingWidgets];
      } catch (e) {
        return defaultWidgets;
      }
    }
    return defaultWidgets;
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('dashboardWidgets', JSON.stringify(widgets));
  }, [widgets]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const toggleVisibility = (id: string) => {
    setWidgets(w => w.map(item => item.id === id ? { ...item, visible: !item.visible } : item));
  };

  const togglePin = (id: string) => {
    setWidgets(w => w.map(item => item.id === id ? { ...item, pinned: !item.pinned } : item));
  };

  const toggleSize = (id: string) => {
    setWidgets(w => w.map(item => {
      if (item.id === id) {
        const nextSize = item.size === 1 ? 2 : item.size === 2 ? 3 : 1;
        return { ...item, size: nextSize };
      }
      return item;
    }));
  };

  const renderWidgetContent = (widget: Widget) => {
    switch (widget.id) {
      case 'certificates':
        return (
          <motion.button
            whileHover={!isEditing ? { scale: 1.05 } : {}}
            className="w-full bg-white p-6 rounded-[2rem] border-4 border-transparent hover:border-orange-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 shadow-md transition-all flex flex-col items-center text-center group h-full justify-center"
          >
            <div className={`bg-orange-100 text-orange-600 p-6 rounded-3xl mb-4 ${!isEditing && 'group-hover:scale-110'} transition-transform flex items-center justify-center`}>
              <FileText className="w-12 h-12" aria-hidden="true" />
            </div>
            <span className="text-xl sm:text-2xl font-black text-slate-800">{t('certificates')}</span>
          </motion.button>
        );
      case 'payTaxes':
        return (
          <motion.button
            whileHover={!isEditing ? { scale: 1.05 } : {}}
            onClick={() => !isEditing && showToast('Tax bill payment initiated', 'info')}
            className="w-full bg-white p-6 rounded-[2rem] border-4 border-transparent hover:border-blue-400 focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 shadow-md transition-all flex flex-col items-center text-center group h-full justify-center"
          >
            <div className={`bg-blue-100 text-blue-600 p-6 rounded-3xl mb-4 ${!isEditing && 'group-hover:scale-110'} transition-transform flex items-center justify-center`}>
              <Wallet className="w-12 h-12" aria-hidden="true" />
            </div>
            <span className="text-xl sm:text-2xl font-black text-slate-800">{t('payTaxes')}</span>
          </motion.button>
        );
      case 'complaints':
        return (
          <motion.button
            whileHover={!isEditing ? { scale: 1.05 } : {}}
            onClick={() => !isEditing && setIsComplaintModalOpen(true)}
            className="w-full bg-white p-6 rounded-[2rem] border-4 border-transparent hover:border-red-400 focus:outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100 shadow-md transition-all flex flex-col items-center text-center group h-full justify-center"
          >
            <div className={`bg-red-100 text-red-600 p-6 rounded-3xl mb-4 ${!isEditing && 'group-hover:scale-110'} transition-transform flex items-center justify-center`}>
              <AlertTriangle className="w-12 h-12" aria-hidden="true" />
            </div>
            <span className="text-xl sm:text-2xl font-black text-slate-800">{t('complaints')}</span>
          </motion.button>
        );
      case 'downloadTaxBill':
        return (
          <button 
            className="w-full h-full bg-white p-6 rounded-3xl shadow-sm border-2 border-transparent focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 hover:border-indigo-400 transition-all text-left flex items-center gap-4 justify-center sm:justify-start"
            onClick={() => !isEditing && showToast('Tax bill downloaded', 'info')}
          >
            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl shrink-0 flex items-center justify-center">
              <Download className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold">{t('downloadTaxBill')}</p>
              <p className="text-xs text-slate-500 uppercase">{t('taxBillDesc')}</p>
            </div>
          </button>
        );
      case 'gramSabhaAgenda':
        return (
          <button 
            className="w-full h-full bg-white p-6 rounded-3xl shadow-sm border-2 border-transparent focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 hover:border-indigo-400 transition-all text-left flex items-center gap-4 justify-center sm:justify-start"
          >
            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl shrink-0 flex items-center justify-center">
              <Calendar className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold">{t('gramSabhaAgenda')}</p>
              <p className="text-xs text-slate-500 uppercase">{t('gramSabhaAgendaDesc')}</p>
            </div>
          </button>
        );
      case 'uploadDocs':
        return (
          <button 
            className="w-full h-full bg-white p-6 rounded-3xl shadow-sm border-2 border-transparent focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 hover:border-indigo-400 transition-all text-left flex items-center gap-4 justify-center sm:justify-start"
            onClick={() => !isEditing && showToast('Document uploaded successfully', 'success')}
          >
            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl shrink-0 flex items-center justify-center">
              <UploadCloud className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold">{t('uploadDocs')}</p>
              <p className="text-xs text-slate-500 uppercase">{t('uploadDocsDesc')}</p>
            </div>
          </button>
        );
      case 'appTracker':
        return (
          <div className="h-full bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-center">
            <h2 className="text-xl font-bold mb-6 text-slate-800">{t('appTracker')}</h2>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-bold">{t('incomeCert')}</span>
                  <span className="text-orange-500 font-bold">{t('pendingReview')}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div className="bg-orange-500 h-3 rounded-full" style={{ width: '60%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-bold">{t('waterScheme')}</span>
                  <span className="text-green-600 font-bold">{t('approved')}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div className="bg-green-500 h-3 rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'villageEvents':
        return <VillageEventsWidget />;
      default:
        return null;
    }
  };

  const pinnedWidgets = widgets.filter(w => w.pinned);
  const unpinnedWidgets = widgets.filter(w => !w.pinned);

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-40 w-full rounded-[2rem]" />
          <Skeleton className="h-40 w-full rounded-[2rem]" />
          <Skeleton className="h-40 w-full rounded-[2rem]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-24 w-full rounded-3xl" />
          <Skeleton className="h-24 w-full rounded-3xl" />
          <Skeleton className="h-24 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
        <div>
          <h2 className="font-bold text-indigo-900">Personalize Dashboard</h2>
          <p className="text-sm text-indigo-700">Pin, resize and reorder widgets to customize your experience.</p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 ${
            isEditing ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50'
          }`}
        >
          {isEditing ? <><Check className="w-4 h-4" /> Done</> : <><Edit2 className="w-4 h-4" /> Edit Layout</>}
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={widgets.map(w => w.id)} strategy={rectSortingStrategy}>
          {pinnedWidgets.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-500 uppercase tracking-wider text-sm flex items-center gap-2">
                <Pin className="w-4 h-4" /> Pinned
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(150px,auto)]">
                {pinnedWidgets.map(widget => (
                  <SortableWidget 
                    key={widget.id} 
                    widget={widget} 
                    isEditing={isEditing}
                    onToggleVisibility={toggleVisibility}
                    onTogglePin={togglePin}
                    onToggleSize={toggleSize}
                  >
                    {renderWidgetContent(widget)}
                  </SortableWidget>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {pinnedWidgets.length > 0 && (
              <h3 className="font-bold text-slate-500 uppercase tracking-wider text-sm">More</h3>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(150px,auto)]">
              {unpinnedWidgets.map(widget => (
                <SortableWidget 
                  key={widget.id} 
                  widget={widget} 
                  isEditing={isEditing}
                  onToggleVisibility={toggleVisibility}
                  onTogglePin={togglePin}
                  onToggleSize={toggleSize}
                >
                  {renderWidgetContent(widget)}
                </SortableWidget>
              ))}
            </div>
          </div>
        </SortableContext>
      </DndContext>

      <FileComplaintModal isOpen={isComplaintModalOpen} onClose={() => setIsComplaintModalOpen(false)} />
      <EmergencyAlertModal isOpen={isEmergencyModalOpen} onClose={() => setIsEmergencyModalOpen(false)} />
    </div>
  );
}
