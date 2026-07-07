import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { X, Sparkles } from 'lucide-react';
import { useToast } from './ToastContext';
import { addToQueue } from '../lib/offlineQueue';
import { generateApplicationCopy } from '../utils/pdf';

const applicationSchema = z.object({
  fullName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email').min(1, 'Required'),
  mobileNumber: z.string().min(1, 'Required'),
  address: z.string().min(1, 'Required'),
  aadharNumber: z.string().optional(),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

const mockProfileData = {
  fullName: 'Rahul Gaikwad',
  email: 'rahul.g@example.com',
  mobileNumber: '+91 98765 43210',
  address: 'Ward 04, Gram Panchayat Area',
  aadharNumber: 'XXXX-XXXX-1234',
};

export default function SchemeApplicationModal({ 
  isOpen, 
  onClose,
  schemeTitle
}: { 
  isOpen: boolean; 
  onClose: () => void;
  schemeTitle: string;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [isAutoFilled, setIsAutoFilled] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
  });

  const onSubmit = async (data: ApplicationFormValues) => {
    if (navigator.onLine) {
      showToast('Application submitted successfully', 'success');
      generateApplicationCopy(schemeTitle, data);
    } else {
      await addToQueue({ type: 'SUBMIT_SCHEME_APPLICATION', payload: { schemeTitle, ...data } });
      showToast('Saved offline. Will sync when connection is restored.', 'info');
      generateApplicationCopy(schemeTitle, data);
    }
    reset();
    setIsAutoFilled(false);
    onClose();
  };

  const handleAutoFill = () => {
    setValue('fullName', mockProfileData.fullName, { shouldValidate: true });
    setValue('email', mockProfileData.email, { shouldValidate: true });
    setValue('mobileNumber', mockProfileData.mobileNumber, { shouldValidate: true });
    setValue('address', mockProfileData.address, { shouldValidate: true });
    setValue('aadharNumber', mockProfileData.aadharNumber, { shouldValidate: true });
    setIsAutoFilled(true);
    showToast('Form auto-filled with profile information', 'info');
  };

  const handleClose = () => {
    reset();
    setIsAutoFilled(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Apply: {schemeTitle}</h2>
          <button onClick={handleClose} aria-label="Close modal"><X className="text-slate-500 hover:text-slate-700" /></button>
        </div>
        
        <button
          type="button"
          onClick={handleAutoFill}
          className="w-full flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 p-3 rounded-xl font-semibold mb-6 hover:bg-indigo-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <Sparkles className="w-5 h-5" />
          Auto-fill from Profile
        </button>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
            <input {...register('fullName')} className={`w-full p-3 rounded-xl border ${isAutoFilled ? 'bg-slate-50 border-indigo-200' : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none'}`} />
            {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
              <input type="email" {...register('email')} className={`w-full p-3 rounded-xl border ${isAutoFilled ? 'bg-slate-50 border-indigo-200' : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none'}`} />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Mobile Number</label>
              <input {...register('mobileNumber')} className={`w-full p-3 rounded-xl border ${isAutoFilled ? 'bg-slate-50 border-indigo-200' : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none'}`} />
              {errors.mobileNumber && <p className="text-red-500 text-xs mt-1">{errors.mobileNumber.message}</p>}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Address</label>
            <input {...register('address')} className={`w-full p-3 rounded-xl border ${isAutoFilled ? 'bg-slate-50 border-indigo-200' : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none'}`} />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Aadhar Number (Optional)</label>
            <input {...register('aadharNumber')} className={`w-full p-3 rounded-xl border ${isAutoFilled ? 'bg-slate-50 border-indigo-200' : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none'}`} />
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={handleClose} className="flex-1 p-3 rounded-xl bg-slate-100 font-bold hover:bg-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300">Cancel</button>
            <button type="submit" className="flex-1 p-3 rounded-xl bg-indigo-900 text-white font-bold hover:bg-indigo-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500">Submit Application</button>
          </div>
        </form>
      </div>
    </div>
  );
}
