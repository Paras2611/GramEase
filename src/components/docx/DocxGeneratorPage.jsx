import React, { useState, useEffect } from 'react';
import { Download, RotateCcw, Sparkles, AlertCircle, CheckCircle2, FileDown, Loader2 } from 'lucide-react';
import TemplateSelector from './TemplateSelector';
import DynamicCertificateForm from './DynamicCertificateForm';
import {
  BUILTIN_TEMPLATES,
  COMMON_SHARED_FIELDS,
  fetchBuiltInTemplate,
  parseTemplateSchema,
  generateAndDownloadDocx,
  getPanchayatInitials,
  getSampleData,
} from '../../services/docxService';
import { getStoredUser } from '../../utils/api';
import { compressImageToMaxSize } from '../../utils/imageCompression';

export default function DocxGeneratorPage() {
  const currentUser = getStoredUser();
  const panchayatInitials = currentUser?.panchayatName
    ? getPanchayatInitials(currentUser.panchayatName)
    : 'BGP';
  const ownVillageName = currentUser?.panchayatName
    ? currentUser.panchayatName.replace(/Gram Panchayat/i, '').trim()
    : 'Borgaon';
  const canUploadCustomTemplate =
    currentUser?.role === 'admin' ||
    (currentUser?.role === 'panchayat' && (currentUser?.panchayatRole || 'sarpanch') === 'sarpanch');
  const [selectedTemplate, setSelectedTemplate] = useState(BUILTIN_TEMPLATES[0]);
  const [customTemplateName, setCustomTemplateName] = useState('');
  const [templateBlob, setTemplateBlob] = useState(null);
  const [schema, setSchema] = useState(null);
  const [formData, setFormData] = useState({
    issueDate: new Date().toISOString().split('T')[0],
    village: ownVillageName,
    district: currentUser?.panchayatDistrict || 'Sangli',
  });
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [status, setStatus] = useState(null);

  const loadTemplateBlob = async (blob, templateIdOrName) => {
    try {
      setLoadingTemplate(true);
      setStatus(null);
      const parsed = await parseTemplateSchema(blob);
      setTemplateBlob(blob);
      setSchema(parsed);

      // Retain common shared fields when switching templates
      setFormData((prev) => {
        const preserved = {};
        for (const key of COMMON_SHARED_FIELDS) {
          if (prev[key]) preserved[key] = prev[key];
        }
        if (!preserved.issueDate) {
          preserved.issueDate = new Date().toISOString().split('T')[0];
        }
        // Initialize loop arrays with 1 empty row
        for (const loop of parsed.loops) {
          preserved[loop.name] = [{}];
        }
        return preserved;
      });
    } catch (err) {
      console.error('Template parse error:', err);
      setStatus({
        type: 'error',
        message: err.message || `Failed to inspect template "${templateIdOrName}".`,
      });
    } finally {
      setLoadingTemplate(false);
    }
  };

  const handleSelectBuiltIn = async (tpl) => {
    setSelectedTemplate(tpl);
    setCustomTemplateName('');
    try {
      setLoadingTemplate(true);
      const blob = await fetchBuiltInTemplate(tpl.file);
      await loadTemplateBlob(blob, tpl.title);
    } catch (err) {
      setLoadingTemplate(false);
      setSchema(null);
      setTemplateBlob(null);
      setStatus({
        type: 'error',
        message: err.message || `Could not load ${tpl.file} from /public/templates/.`,
      });
    }
  };

  const handleUploadCustom = async (file) => {
    setCustomTemplateName(file.name);
    await loadTemplateBlob(file, file.name);
  };

  useEffect(() => {
    handleSelectBuiltIn(BUILTIN_TEMPLATES[0]);
  }, []);

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (name, file) => {
    if (!file) {
      setFormData((prev) => {
        if (prev[name]?.previewUrl) {
          URL.revokeObjectURL(prev[name].previewUrl);
        }
        const next = { ...prev };
        delete next[name];
        return next;
      });
      return;
    }

    try {
      const compressed = await compressImageToMaxSize(file, 500 * 1024);
      setFormData((prev) => {
        if (prev[name]?.previewUrl) {
          URL.revokeObjectURL(prev[name].previewUrl);
        }
        return {
          ...prev,
          [name]: {
            file: compressed,
            previewUrl: URL.createObjectURL(compressed),
          },
        };
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Image could not be processed (max 500 KB).',
      });
    }
  };

  const handleAddLoopRow = (loopName) => {
    setFormData((prev) => ({
      ...prev,
      [loopName]: [...(Array.isArray(prev[loopName]) ? prev[loopName] : [{}]), {}],
    }));
  };

  const handleRemoveLoopRow = (loopName, index) => {
    setFormData((prev) => ({
      ...prev,
      [loopName]: (prev[loopName] || []).filter((_, i) => i !== index),
    }));
  };

  const handleChangeLoopCell = (loopName, rowIndex, fieldName, value) => {
    setFormData((prev) => {
      const rows = [...(prev[loopName] || [{}])];
      rows[rowIndex] = { ...(rows[rowIndex] || {}), [fieldName]: value };
      return { ...prev, [loopName]: rows };
    });
  };

  const handleReset = () => {
    const resetState = { issueDate: new Date().toISOString().split('T')[0] };
    if (schema?.loops) {
      for (const loop of schema.loops) {
        resetState[loop.name] = [{}];
      }
    }
    setFormData(resetState);
    setStatus({ type: 'success', message: 'Form fields have been reset.' });
  };

  const handleLoadSample = () => {
    const sample = getSampleData(customTemplateName ? 'residence' : selectedTemplate.id);
    setFormData((prev) => ({ ...prev, ...sample }));
    setStatus({
      type: 'success',
      message: 'Sample Marathi & English data loaded. You can now edit or click Download .docx!',
    });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!templateBlob || !schema) return;
    try {
      setGenerating(true);
      setStatus(null);
      const certTypeLabel = customTemplateName
        ? customTemplateName.replace(/\.docx$/i, '')
        : selectedTemplate.title;
      const fileName = await generateAndDownloadDocx(templateBlob, formData, schema, certTypeLabel, panchayatInitials);
      setStatus({
        type: 'success',
        message: `Generated and downloaded "${fileName}" cleanly in your browser!`,
      });
    } catch (err) {
      console.error('DOCX generation error:', err);
      setStatus({
        type: 'error',
        message: err.message || 'Failed to generate .docx certificate.',
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 text-white p-6 sm:p-8 rounded-[2rem] shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
            100% Client-Side Word (.docx) Engine &bull; easy-template-x
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
            Gram Panchayat .docx Certificate Generator
          </h2>
          <p className="text-xs sm:text-sm text-indigo-200/90 mt-1">
            Auto-parses {'{tags}'}, Marathi Unicode, image placeholders, and multi-row tables directly in your browser.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={loadingTemplate || !schema}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            Load Sample Data
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={loadingTemplate || !schema}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Form
          </button>
        </div>
      </div>

      {/* Status / Error Banner */}
      {status && (
        <div
          className={`p-4 rounded-2xl border text-sm flex items-start gap-3 ${
            status.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          )}
          <p className="font-medium">{status.message}</p>
        </div>
      )}

      {/* Step 1: Template Selector */}
      <TemplateSelector
        selectedTemplateId={selectedTemplate.id}
        customTemplateName={customTemplateName}
        onSelectBuiltIn={handleSelectBuiltIn}
        onUploadCustom={handleUploadCustom}
        loading={loadingTemplate}
        allowCustomUpload={canUploadCustomTemplate}
      />

      {/* Loading Indicator */}
      {loadingTemplate && (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 flex items-center justify-center gap-3 text-indigo-700 font-bold text-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
          Inspecting .docx template tags via TemplateHandler.parseTags()...
        </div>
      )}

      {/* Step 2: Auto-Generated Form & Download */}
      {!loadingTemplate && schema && (
        <form onSubmit={handleGenerate} className="space-y-6">
          <DynamicCertificateForm
            schema={schema}
            formData={formData}
            onFieldChange={handleFieldChange}
            onImageChange={handleImageChange}
            onAddLoopRow={handleAddLoopRow}
            onRemoveLoopRow={handleRemoveLoopRow}
            onChangeLoopCell={handleChangeLoopCell}
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={generating}
              className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing .docx...
                </>
              ) : (
                <>
                  <FileDown className="w-5 h-5" />
                  Generate &amp; Download .docx Certificate
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
