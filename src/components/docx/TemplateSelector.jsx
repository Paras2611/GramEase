import React, { useRef, useState } from 'react';
import { FileText, UploadCloud, CheckCircle2, FileCode2 } from 'lucide-react';
import { BUILTIN_TEMPLATES } from '../../services/docxService';

export default function TemplateSelector({
  selectedTemplateId,
  customTemplateName,
  onSelectBuiltIn,
  onUploadCustom,
  loading,
  allowCustomUpload = true,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.docx')) {
      alert('Please upload a valid .docx Word template file.');
      return;
    }
    onUploadCustom(file);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            1. Select or Upload .docx Template
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose one of the 7 standard Gram Panchayat templates or upload your own custom .docx file.
          </p>
        </div>
        {customTemplateName && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
            <FileCode2 className="w-3.5 h-3.5" />
            Custom: {customTemplateName}
          </span>
        )}
      </div>

      {/* Built-in 7 Templates Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {BUILTIN_TEMPLATES.map((tpl) => {
          const isSelected = !customTemplateName && selectedTemplateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              disabled={loading}
              onClick={() => onSelectBuiltIn(tpl)}
              className={`text-left p-4 rounded-2xl border-2 transition-all flex flex-col justify-between relative ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                  : 'border-slate-200 hover:border-indigo-300 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {tpl.badge}
                  </span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                </div>
                <h4 className="font-bold text-sm text-slate-900 leading-snug">{tpl.title}</h4>
                <p className="text-xs font-semibold text-indigo-700 mt-0.5">{tpl.marathiTitle}</p>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">{tpl.description}</p>
              </div>
              <p className="text-[10px] font-mono text-slate-400 mt-3 truncate">{tpl.file}</p>
            </button>
          );
        })}

        {/* Custom .docx Upload Dropzone (Admin & Sarpanch only) */}
        {allowCustomUpload && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer p-4 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center min-h-[140px] ${
              isDragging
                ? 'border-indigo-600 bg-indigo-50'
                : customTemplateName
                ? 'border-emerald-500 bg-emerald-50/40'
                : 'border-slate-300 hover:border-indigo-400 bg-slate-50/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <UploadCloud className="w-7 h-7 text-indigo-600 mb-2" />
            <p className="text-xs font-bold text-slate-800">Upload Custom .docx</p>
            <p className="text-[11px] text-slate-500 mt-1">
              Drag &amp; drop or click to test any modified Word template
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
