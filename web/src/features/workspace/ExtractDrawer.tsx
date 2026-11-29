import { useState, type FormEvent } from 'react';
import type { DrawerState, WorkspaceExtract, WorkspaceProject } from './types';

interface ExtractDrawerProps {
  drawerState: DrawerState;
  projects: WorkspaceProject[];
  activeProjectId: string;
  extract: WorkspaceExtract | null;
  onClose: () => void;
  onSaveDetails: (extractId: string, notes: string, tags: string[]) => void;
  onCreateExtract: (payload: {
    projectId: string;
    quote: string;
    sourceTitle: string;
    sourceUrl: string;
    tags: string[];
    notes: string;
  }) => void;
}

function parseTags(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((item) => item.trim().replace(/^#/, '').toLowerCase())
        .filter(Boolean)
    )
  );
}

export function ExtractDrawer({
  drawerState,
  projects,
  activeProjectId,
  extract,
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
        aria-label={drawerState.mode === 'create' ? 'Add new extract' : 'Extract inspector'}
        className="fixed inset-y-0 right-0 z-40 w-full sm:w-96 shrink-0 border-l border-zinc-800 bg-zinc-900/95 xl:bg-zinc-900/90 flex flex-col xl:static"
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
            defaultProjectId={
              activeProjectId !== 'all' ? activeProjectId : (projects[0]?.id ?? '')
            }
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
  onSave: (extractId: string, notes: string, tags: string[]) => void;
}

function InspectPanel({ extract, onClose, onSave }: InspectPanelProps) {
  const [notes, setNotes] = useState(extract.notes);
  const [tagsInput, setTagsInput] = useState(extract.tags.join(', '));
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(extract.id, notes.trim(), parseTags(tagsInput));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1500);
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
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-2">
              Captured Quote
            </div>
            <blockquote className="border-l-2 border-[#FFBF00] pl-3 text-[13px] leading-relaxed text-zinc-100">
              “{extract.quote}”
            </blockquote>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Source Provenance
            </div>
            <p className="text-xs font-medium text-zinc-200">{extract.sourceTitle}</p>
            <a
              href={extract.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="block font-mono text-[11px] text-zinc-400 hover:text-zinc-200 truncate"
            >
              {extract.sourceUrl}
            </a>
            <p className="font-mono text-[10px] text-zinc-500 pt-0.5">
              Saved {extract.savedAt}
            </p>
          </div>

          <div>
            <label
              htmlFor="inspect-tags"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Tags (comma separated)
            </label>
            <input
              id="inspect-tags"
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="webgpu, embeddings, sync"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="inspect-notes"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Research Notes
            </label>
            <textarea
              id="inspect-notes"
              rows={5}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add local context or synthesis notes..."
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none resize-none"
            />
          </div>
        </div>

        <div className="shrink-0 border-t border-zinc-800 p-4 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-[#FFBF00]">
            {savedNotice ? 'Saved locally' : ''}
          </span>
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-medium transition-colors cursor-pointer"
          >
            Save changes
          </button>
        </div>
      </form>
    </>
  );
}

interface CreatePanelProps {
  projects: WorkspaceProject[];
  defaultProjectId: string;
  onClose: () => void;
  onCreate: (payload: {
    projectId: string;
    quote: string;
    sourceTitle: string;
    sourceUrl: string;
    tags: string[];
    notes: string;
  }) => void;
}

function CreatePanel({
  projects,
  defaultProjectId,
  onClose,
  onCreate,
}: CreatePanelProps) {
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [quote, setQuote] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!quote.trim() || !projectId) {
      return;
    }

    onCreate({
      projectId,
      quote: quote.trim(),
      sourceTitle: sourceTitle.trim() || 'Untitled Source',
      sourceUrl: sourceUrl.trim() || 'https://extractum.dev',
      tags: parseTags(tagsInput),
      notes: notes.trim(),
    });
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
              onChange={(event) => setProjectId(event.target.value)}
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
              rows={4}
              value={quote}
              onChange={(event) => setQuote(event.target.value)}
              placeholder="Paste highlighted paragraph..."
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="create-title"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Source Title
            </label>
            <input
              id="create-title"
              type="text"
              value={sourceTitle}
              onChange={(event) => setSourceTitle(event.target.value)}
              placeholder="Article or specification title"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none"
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

          <div>
            <label
              htmlFor="create-tags"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Tags (comma separated)
            </label>
            <input
              id="create-tags"
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="webgpu, local-first"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="create-notes"
              className="block font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Notes
            </label>
            <textarea
              id="create-notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Optional context..."
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none resize-none"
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
            className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-medium transition-colors cursor-pointer"
          >
            Save extract
          </button>
        </div>
      </form>
    </>
  );
}
