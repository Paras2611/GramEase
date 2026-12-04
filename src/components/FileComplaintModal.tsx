import { useState, useRef, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { X, Upload, CheckCircle2 } from 'lucide-react';
import { useToast } from './ToastContext';
import { addToQueue } from '../lib/offlineQueue';
import { generateComplaintCopy } from '../utils/pdf';
import { compressImageToMaxSize } from '../utils/imageCompression';

const complaintSchema = z.object({
  title: z.string().min(1, 'Required'),
  category: z.string().min(1, 'Required'),
  locationDescription: z.string().min(1, 'Required'),
  description: z.string().min(1, 'Required'),
  evidence: z.any().optional(),
});

type ComplaintFormValues = z.infer<typeof complaintSchema>;

export default function FileComplaintModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors }, reset } = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintSchema),
  });

  const handleEvidenceChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    try {
      const processed = file.type.startsWith('image/')
        ? await compressImageToMaxSize(file, 500 * 1024)
        : file;
      setEvidenceFile(processed);
      setValue('evidence', processed);
    } catch {
      setEvidenceFile(file);
      setValue('evidence', file);
    } finally {
      setIsCompressing(false);
    }
  };

  const onSubmit = async (data: ComplaintFormValues) => {
    if (navigator.onLine) {
      console.log('Submitted online:', data);
      showToast('Complaint submitted successfully', 'success');
      generateComplaintCopy(data);
    } else {
      console.log('Queued offline:', data);
      await addToQueue({ type: 'SUBMIT_COMPLAINT', payload: data });
      showToast('Saved offline. Will sync when connection is restored.', 'info');
      generateComplaintCopy(data);
    }
    setEvidenceFile(null);
    reset();
    onClose();
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">{t('fileNewComplaint')}</h2>
          <button onClick={onClose}><X className="text-slate-500" /></button>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-bold">{t('complaintTitle')}</label>
            <input {...register('title')} className="w-full p-3 rounded-xl border border-slate-200" />
            {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold">{t('category')}</label>
            <select {...register('category')} className="w-full p-3 rounded-xl border border-slate-200">
                <option value="">{t('allCategories')}</option>
                <option value="Water">Water</option>
                <option value="Roads">Roads</option>
                <option value="Electricity">Electricity</option>
            </select>
            {errors.category && <p className="text-red-500 text-xs">{errors.category.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold">{t('locationDescription')}</label>
            <input {...register('locationDescription')} className="w-full p-3 rounded-xl border border-slate-200" />
            {errors.locationDescription && <p className="text-red-500 text-xs">{errors.locationDescription.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold">{t('description')}</label>
            <textarea {...register('description')} className="w-full p-3 rounded-xl border border-slate-200" rows={3}></textarea>
            {errors.description && <p className="text-red-500 text-xs">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold">{t('evidence')}</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-6 flex flex-col items-center justify-center text-slate-400 cursor-pointer transition-colors"
            >
              {isCompressing ? (
                <span className="text-sm font-semibold text-indigo-600">Optimizing image (&le; 500 KB)...</span>
              ) : evidenceFile ? (
                <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="truncate max-w-[240px]">{evidenceFile.name}</span>
                  <span className="text-xs text-slate-500">({Math.round(evidenceFile.size / 1024)} KB)</span>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-sm">Click to upload photo (auto-compressed &le; 500 KB)</span>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleEvidenceChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 p-3 rounded-xl bg-slate-100 font-bold">{t('cancel')}</button>
            <button type="submit" className="flex-1 p-3 rounded-xl bg-indigo-900 text-white font-bold">{t('submit')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
