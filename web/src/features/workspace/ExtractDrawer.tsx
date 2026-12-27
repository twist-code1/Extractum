import { useState, type CSSProperties, type FormEvent } from 'react';
import type { DrawerState, WorkspaceExtract, WorkspaceProject } from './types';
import { extractumApi } from '../../shared/api/extractumApi';
import { generate } from '@extractum/engine'

interface ExtractDrawerProps {
  drawerState: DrawerState;
  projects: WorkspaceProject[];
  activeProjectId: number | null;
  extract: WorkspaceExtract | null;
  width: number;
  onClose: () => void;
  onSaveDetails: (
    extractId: number,
    payload: {
      quote: string;
      sourceUrl: string;
    }
  ) => Promise<void> | void;
  onCreateExtract: (payload: {
    projectId: number;
    quote: string;
    sourceUrl: string;
  }) => Promise<void> | void;
}

export function ExtractDrawer({
  drawerState,
  projects,
  activeProjectId,
  extract,
  width,
  onClose,
  onSaveDetails,
  onCreateExtract,
}: ExtractDrawerProps) {
  if (drawerState.mode === 'closed') {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 z-30 bg-zinc-950/70 backdrop-blur-sm xl:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        style={{ '--drawer-width': `${width}px` } as CSSProperties}
        aria-label={
          drawerState.mode === 'create'
            ? 'Add new extract'
            : drawerState.mode === 'craft'
              ? 'Craft a result'
              : 'Extract inspector'
        }
        className="enter-soft fixed inset-y-0 right-0 z-40 w-full sm:w-96 xl:w-[var(--drawer-width)] shrink-0 border-l border-[#FFBF00]/15 bg-zinc-900/95 shadow-2xl shadow-black/30 xl:bg-zinc-900/85 flex flex-col xl:static"
      >
        {drawerState.mode === 'inspect' && extract ? (
          <InspectPanel
            key={extract.id}
            extract={extract}
            onClose={onClose}
            onSave={onSaveDetails}
          />
        ) : drawerState.mode === 'craft' ? (
          <CraftPanel
            projects={projects}
            defaultProjectId={activeProjectId ?? projects[0]?.id ?? 0}
            onClose={onClose}
          />
        ) : (
          <CreatePanel
            projects={projects}
            defaultProjectId={activeProjectId ?? projects[0]?.id ?? 0}
            onClose={onClose}
            onCreate={onCreateExtract}
          />
        )}
      </aside>
    </>
  );
}

function CraftPanel({
  projects,
  defaultProjectId,
  onClose,
}: {
  projects: WorkspaceProject[];
  defaultProjectId: number;
  onClose: () => void;
}) {
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [outputType, setOutputType] = useState<'essay' | 'presentation' | 'table'>('essay');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isGenerating) return;

    setIsGenerating(true);
    setGenerationError(null);
    setResult(null);
    try {
      const paragraphs = await extractumApi.paragraphs.getAll(projectId);
      const sourceText = paragraphs.map((paragraph) => {
        const content = paragraph.content;
        if (typeof content === 'string') return content;
        if (content && typeof content === 'object') {
          const record = content as Record<string, unknown>;
          if (typeof record.quote === 'string') return record.quote;
          if (typeof record.text === 'string') return record.text;
          return JSON.stringify(content);
        }
        return String(content ?? '');
      }).filter(Boolean).join('\n\n');
      const input = [sourceText && `Source material:\n${sourceText}`, prompt.trim() && `Instructions:\n${prompt.trim()}`].filter(Boolean).join('\n\n');
      const generated = await generate(outputType, input);
      setResult(generated);
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const outputOptions = [
    { value: 'essay', title: 'essay', description: 'A concise overview of the materials' },
    { value: 'presentation', title: 'Presentation', description: 'A clear slide-by-slide outline' },
    { value: 'table', title: 'Table', description: 'Key information organized into rows' },
  ] as const;

  return (
    <>
      <div className="h-16 shrink-0 px-5 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/30">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">extract // craft</p>
          <h2 className="mt-0.5 text-sm font-medium text-zinc-100">Create a result</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close craft panel"
          className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition-colors hover:border-[#FFBF00]/30 hover:bg-[#FFBF00]/10 hover:text-zinc-100"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleGenerate} className="flex min-h-0 flex-1 flex-col">
        <div className="scrollbar-dark flex-1 space-y-4 overflow-y-auto p-4">
          <div>
            <label htmlFor="craft-project" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-zinc-500">Project</label>
            <select
              id="craft-project"
              value={projectId}
              onChange={(event) => setProjectId(Number(event.target.value))}
              disabled={projects.length === 0}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 transition-colors focus:border-[#FFBF00] focus:outline-none"
            >
              {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
            </select>
          </div>

          <fieldset>
            <legend className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">Output format</legend>
            <div className="space-y-1.5">
              {outputOptions.map((option) => {
                const selected = outputType === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-md border px-2.5 py-2 transition-all duration-200 ${selected ? 'border-[#FFBF00]/40 bg-[#FFBF00]/[0.07] shadow-[inset_2px_0_0_#FFBF00]' : 'border-zinc-800 bg-zinc-950/40 hover:border-zinc-700 hover:bg-zinc-900/60'}`}
                  >
                    <input
                      type="radio"
                      name="craft-output-type"
                      value={option.value}
                      checked={selected}
                      onChange={() => setOutputType(option.value)}
                      className="mt-0.5 accent-[#FFBF00]"
                    />
                    <span className="min-w-0">
                      <span className={`block text-xs font-medium ${selected ? 'text-[#FFD34D]' : 'text-zinc-200'}`}>{option.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-zinc-500">{option.description}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="craft-prompt" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-zinc-500">Additional prompt <span className="font-sans normal-case tracking-normal">(optional)</span></label>
            <textarea
              id="craft-prompt"
              rows={5}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="For example: highlight the main arguments and add a brief conclusion…"
              className="w-full resize-y rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-[#FFBF00] focus:outline-none"
            />
          </div>
          {generationError && (
            <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-300">
              {generationError}
            </p>
          )}
          {result && (
            <section aria-live="polite" className="rounded-md border border-[#FFBF00]/25 bg-zinc-950/70 p-3">
              <h3 className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#FFBF00]">Generated result</h3>
              <div className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-200">{result}</div>
            </section>
          )}
        </div>

        <div className="shrink-0 flex justify-end border-t border-zinc-800 p-4">
          <button
            type="submit"
            disabled={projects.length === 0 || isGenerating}
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 hover:bg-white disabled:opacity-50 text-xs font-medium transition-colors cursor-pointer"
          >
            {isGenerating
              ? 'Generating…'
              : `Generate ${outputOptions.find((option) => option.value === outputType)?.title.toLowerCase()}`}
          </button>
        </div>
      </form>
    </>
  );
}

interface InspectPanelProps {
  extract: WorkspaceExtract;
  onClose: () => void;
  onSave: (
    extractId: number,
    payload: {
      quote: string;
      sourceUrl: string;
    }
  ) => Promise<void> | void;
}

function InspectPanel({ extract, onClose, onSave }: InspectPanelProps) {
  const [quote, setQuote] = useState(extract.quote);
  const [sourceUrl, setSourceUrl] = useState(extract.sourceUrl);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!quote.trim() || isSaving) {
      return;
    }
    setIsSaving(true);
    try {
      await onSave(extract.id, {
        quote: quote.trim(),
        sourceUrl: sourceUrl.trim() || 'https://extractum.dev',
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1500);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="h-14 shrink-0 px-4 border-b border-zinc-800 flex items-center justify-between">
        <span className="font-mono text-xs text-zinc-300">extract // inspector</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-dark">
          <div>
            <label
              htmlFor="inspect-quote"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Captured Quote
            </label>
            <textarea
              id="inspect-quote"
              required
              rows={6}
              value={quote}
              onChange={(event) => setQuote(event.target.value)}
              className="w-full rounded-lg border border-zinc-800 border-l-2 border-l-[#FFBF00] bg-zinc-950/80 px-3 py-2 text-[13px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 transition-shadow focus:border-[#FFBF00] focus:outline-none focus:ring-2 focus:ring-[#FFBF00]/10 resize-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="inspect-source-url"
                className="font-mono text-[10px] uppercase tracking-wider text-zinc-500"
              >
                Source URL
              </label>
              <span className="font-mono text-[10px] text-zinc-500">
                Saved {extract.savedAt}
              </span>
            </div>
            <input
              id="inspect-source-url"
              type="url"
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              placeholder="https://example.com/article"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-[11px] text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none"
            />
          </div>
        </div>

        <div className="shrink-0 border-t border-zinc-800 p-4 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-[#FFBF00]">
            {savedNotice ? 'Saved' : ''}
          </span>
          <button
            type="submit"
            disabled={isSaving}
            className="px-3.5 py-2 rounded-lg bg-[#FFBF00] text-zinc-950 hover:bg-[#FFD34D] hover:shadow-md hover:shadow-[#FFBF00]/15 disabled:opacity-50 text-xs font-semibold transition-all duration-200 cursor-pointer"
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </>
  );
}

interface CreatePanelProps {
  projects: WorkspaceProject[];
  defaultProjectId: number;
  onClose: () => void;
  onCreate: (payload: {
    projectId: number;
    quote: string;
    sourceUrl: string;
  }) => Promise<void> | void;
}

function CreatePanel({
  projects,
  defaultProjectId,
  onClose,
  onCreate,
}: CreatePanelProps) {
  const [projectId, setProjectId] = useState<number>(defaultProjectId);
  const [quote, setQuote] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!quote.trim() || !projectId || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreate({
        projectId,
        quote: quote.trim(),
        sourceUrl: sourceUrl.trim() || 'https://extractum.dev',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="h-14 shrink-0 px-4 border-b border-zinc-800 flex items-center justify-between">
        <span className="font-mono text-xs text-zinc-300">extract // new</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close new extract panel"
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-dark">
          <div>
            <label
              htmlFor="create-project"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Project
            </label>
            <select
              id="create-project"
              value={projectId}
              onChange={(event) => setProjectId(Number(event.target.value))}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:border-[#FFBF00] focus:outline-none"
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="create-quote"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Quote
            </label>
            <textarea
              id="create-quote"
              required
              rows={6}
              value={quote}
              onChange={(event) => setQuote(event.target.value)}
              placeholder="Paste highlighted paragraph..."
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="create-url"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Source URL
            </label>
            <input
              id="create-url"
              type="url"
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              placeholder="https://example.com/article"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none"
            />
          </div>
        </div>

        <div className="shrink-0 border-t border-zinc-800 p-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-md border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-zinc-100 text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 hover:bg-white disabled:opacity-50 text-xs font-medium transition-colors cursor-pointer"
          >
            {isSubmitting ? 'Saving...' : 'Save extract'}
          </button>
        </div>
      </form>
    </>
  );
}
