import { useState, type CSSProperties, type FormEvent } from 'react';
import type { DrawerState, WorkspaceExtract, WorkspaceProject } from './types';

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
        className="fixed inset-0 z-30 bg-zinc-950/70 xl:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        style={{ '--drawer-width': `${width}px` } as CSSProperties}
        aria-label={drawerState.mode === 'create' ? 'Add new extract' : 'Extract inspector'}
        className="fixed inset-y-0 right-0 z-40 w-full sm:w-96 xl:w-[var(--drawer-width)] shrink-0 border-l border-zinc-800/90 bg-zinc-900/95 xl:bg-zinc-900/85 flex flex-col xl:static"
      >
        {drawerState.mode === 'inspect' && extract ? (
          <InspectPanel
            key={extract.id}
            extract={extract}
            onClose={onClose}
            onSave={onSaveDetails}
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
              className="w-full rounded-md border border-zinc-800 border-l-2 border-l-[#FFBF00] bg-zinc-950 px-3 py-2 text-[13px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none resize-none"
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
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 hover:bg-white disabled:opacity-50 text-xs font-medium transition-colors cursor-pointer"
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
