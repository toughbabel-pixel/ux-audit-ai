import { useMemo, useState } from 'react';
import SectionCard from './components/SectionCard';

const sections = [
  ['usabilityIssues', 'Usability Issues'],
  ['accessibilityIssues', 'Accessibility Issues'],
  ['layoutProblems', 'Layout Problems'],
  ['improvementSuggestions', 'Improvement Suggestions']
];

export default function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const canAnalyze = useMemo(() => !!file && status !== 'analyzing', [file, status]);

  const onSelectFile = (event) => {
    const selected = event.target.files?.[0];
    setAnalysis(null);
    setError('');

    if (!selected) {
      return;
    }

    if (!selected.type.startsWith('image/')) {
      setError('Please upload a valid image file.');
      setFile(null);
      setPreview('');
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const analyzeImage = async () => {
    if (!file) return;

    setStatus('analyzing');
    setError('');

    const formData = new FormData();
    formData.append('screenshot', file);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Failed to analyze screenshot.');
      }

      const data = await response.json();
      setAnalysis(data);
      setStatus('done');
    } catch (apiError) {
      setError(apiError.message || 'Unexpected error while analyzing.');
      setStatus('idle');
    }
  };

  const exportPdf = async () => {
    if (!analysis) return;

    setStatus('exporting');
    setError('');

    try {
      const response = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysis,
          fileName: file?.name || 'uploaded-screenshot'
        })
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Failed to export PDF.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ux-audit-report.pdf';
      link.click();
      window.URL.revokeObjectURL(url);
      setStatus('done');
    } catch (exportError) {
      setError(exportError.message || 'Could not export report.');
      setStatus('done');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto grid max-w-7xl gap-6 p-6 lg:grid-cols-[1.1fr_1.6fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h1 className="text-2xl font-bold text-cyan-300">UX Audit AI</h1>
          <p className="mt-2 text-sm text-slate-300">
            Upload a UI screenshot and get instant AI-powered UX, accessibility, and layout feedback.
          </p>

          <label
            htmlFor="upload"
            className="mt-6 flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-cyan-500/60 bg-slate-950/40 p-4 text-center transition hover:border-cyan-400"
          >
            <input id="upload" type="file" accept="image/*" className="hidden" onChange={onSelectFile} />
            {preview ? (
              <img src={preview} alt="Uploaded preview" className="max-h-60 rounded-lg object-contain" />
            ) : (
              <>
                <span className="text-sm font-semibold text-cyan-200">Drag & drop or click to upload</span>
                <span className="mt-2 text-xs text-slate-400">PNG, JPG, JPEG, WebP supported</span>
              </>
            )}
          </label>

          <div className="mt-4 flex gap-3">
            <button
              onClick={analyzeImage}
              disabled={!canAnalyze}
              className="rounded-md bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              {status === 'analyzing' ? 'Analyzing...' : 'Analyze Screenshot'}
            </button>
            <button
              onClick={exportPdf}
              disabled={!analysis || status === 'exporting'}
              className="rounded-md border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-500"
            >
              {status === 'exporting' ? 'Exporting...' : 'Export PDF Report'}
            </button>
          </div>

          {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-lg font-semibold text-slate-100">Analysis Results</h2>
          <p className="mt-1 text-sm text-slate-400">Structured feedback grouped by UX impact category.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {sections.map(([key, title]) => (
              <SectionCard key={key} title={title} items={analysis?.[key] || []} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
