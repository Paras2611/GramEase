import React from 'react';
import { Plus, Trash2, Table as TableIcon } from 'lucide-react';

export default function RepeatableTableSection({
  loop,
  rows,
  onAddRow,
  onRemoveRow,
  onChangeCell,
}) {
  const safeRows = Array.isArray(rows) && rows.length > 0 ? rows : [{}];

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TableIcon className="w-4 h-4 text-indigo-600" />
          <h4 className="text-sm font-bold text-slate-900">
            {loop.label} <span className="text-xs font-mono text-slate-500">({`{#${loop.name}}`})</span>
          </h4>
        </div>
        <button
          type="button"
          onClick={() => onAddRow(loop.name)}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Row
        </button>
      </div>

      <div className="space-y-3">
        {safeRows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 relative"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-indigo-700">Row #{rowIndex + 1}</span>
              {safeRows.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveRow(loop.name, rowIndex)}
                  className="text-rose-600 hover:text-rose-700 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove Row
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {loop.fields.map((field) => (
                <div key={field.name}>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {field.label}
                  </label>
                  <input
                    type={field.type === 'date' ? 'date' : 'text'}
                    value={row?.[field.name] || ''}
                    onChange={(e) =>
                      onChangeCell(loop.name, rowIndex, field.name, e.target.value)
                    }
                    placeholder={`Enter ${field.label}`}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
