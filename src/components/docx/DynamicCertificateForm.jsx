import React from 'react';
import { Image as ImageIcon, Info, X } from 'lucide-react';
import RepeatableTableSection from './RepeatableTableSection';

export default function DynamicCertificateForm({
  schema,
  formData,
  onFieldChange,
  onImageChange,
  onAddLoopRow,
  onRemoveLoopRow,
  onChangeLoopCell,
}) {
  if (!schema) return null;

  const textAndDateFields = schema.fields.filter((f) => f.type !== 'image');
  const imageFields = schema.fields.filter((f) => f.type === 'image');

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-black text-slate-900">
            2. Fill Certificate Details ({schema.totalRawTags} tags detected)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Fields are auto-generated from the selected .docx template. Common village details are preserved across templates.
          </p>
        </div>
      </div>

      {/* Subtle Unicode Marathi Helper Note */}
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Unicode Marathi Note:</strong> You can type directly in Marathi (मराठी) or English. When editing custom{' '}
          <code className="bg-amber-100 px-1 rounded">.docx</code> templates in MS Word or LibreOffice, ensure{' '}
          <code className="bg-amber-100 px-1 rounded">{'{placeholder}'}</code> tags use Unicode fonts (e.g.,{' '}
          <strong>Mangal</strong>, <strong>Nirmala UI</strong>, or <strong>Noto Sans Devanagari</strong>) rather than legacy Kruti Dev / Shivaji encodings.
        </p>
      </div>

      {/* Scalar Text & Date Fields */}
      {textAndDateFields.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {textAndDateFields.map((field) => (
            <div key={field.name}>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {field.label}{' '}
                <span className="text-[10px] font-mono text-slate-400">{`{${field.name}}`}</span>
              </label>
              <input
                type={field.type === 'date' ? 'date' : 'text'}
                value={formData[field.name] || ''}
                onChange={(e) => onFieldChange(field.name, e.target.value)}
                placeholder={`Enter ${field.label}`}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
        </div>
      )}

      {/* Image / Photo / Signature Upload Fields */}
      {imageFields.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-indigo-600" />
            Photo &amp; Signature Placeholders (PNG / JPEG)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {imageFields.map((field) => {
              const current = formData[field.name];
              return (
                <div
                  key={field.name}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center gap-3"
                >
                  {current?.previewUrl ? (
                    <div className="relative shrink-0">
                      <img
                        src={current.previewUrl}
                        alt={field.label}
                        className="w-14 h-14 object-cover rounded-xl border border-slate-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => onImageChange(field.name, null)}
                        className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-0.5 shadow"
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center text-slate-400 shrink-0">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{field.label}</p>
                    <p className="text-[10px] font-mono text-slate-400 mb-1.5">{`{${field.name}}`}</p>
                    <input
                      type="file"
                      accept="image/png, image/jpeg"
                      onChange={(e) => onImageChange(field.name, e.target.files?.[0] || null)}
                      className="block w-full text-[11px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Repeatable Loop Table Sections */}
      {schema.loops.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
          {schema.loops.map((loop) => (
            <RepeatableTableSection
              key={loop.name}
              loop={loop}
              rows={formData[loop.name]}
              onAddRow={onAddLoopRow}
              onRemoveRow={onRemoveLoopRow}
              onChangeCell={onChangeLoopCell}
            />
          ))}
        </div>
      )}
    </div>
  );
}
