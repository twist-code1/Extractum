import { useState } from 'react';
import type { ViewMode, WorkspaceExtract } from './types';

interface ExtractCardProps {
  extract: WorkspaceExtract;
  projectName?: string;
  viewMode: ViewMode;
  matchScore?: number;
  isSelected: boolean;
  onInspect: (extractId: string) => void;
  onDelete: (extractId: string) => void;
}

export function ExtractCard({
  extract,
  projectName,
  viewMode,
  matchScore,
  isSelected,
  onInspect,
  onDelete,
}: ExtractCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(extract.quote);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      className={`group rounded-lg border bg-zinc-900/60 p-4 flex flex-col justify-between gap-3 transition-colors ${
        isSelected
          ? 'border-zinc-600 bg-zinc-900'
          : 'border-zinc-800 hover:border-zinc-700'
      } ${viewMode === 'list' ? 'sm:flex-row sm:items-start sm:gap-5' : ''}`}
    >
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {projectName && (
              <span className="font-mono text-[10px] text-zinc-400 border border-zinc-800 bg-zinc-950/80 px-1.5 py-0.5 rounded">
                {projectName}
              </span>
            )}
            <span className="font-mono text-[10px] text-zinc-500">{extract.savedAt}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {matchScore !== undefined && (
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#FFBF00]/10 text-[#FFBF00] border border-[#FFBF00]/25">
                {matchScore}% match
              </span>
            )}

            <div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={handleCopy}
                title="Copy quote"
                aria-label="Copy quote"
                className="p-1 rounded border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors cursor-pointer"
              >
                {copied ? (
                  <svg
                    className="w-3.5 h-3.5 text-[#FFBF00]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => onInspect(extract.id)}
                title="Open details"
                aria-label="Open details"
                className="p-1 rounded border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M15 3v18" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => onDelete(extract.id)}
                title="Delete extract"
                aria-label="Delete extract"
                className="p-1 rounded border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18" />
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <blockquote
          onClick={() => onInspect(extract.id)}
          className="border-l-2 border-[#FFBF00] pl-3 text-[13px] leading-relaxed text-zinc-100 cursor-pointer"
        >
          “{extract.quote}”
        </blockquote>

        <div className="flex flex-wrap items-center gap-1.5">
          {extract.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-[10px] px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <div
        className={`pt-2.5 border-t border-zinc-800/80 flex items-center justify-between gap-2 ${
          viewMode === 'list' ? 'sm:w-64 sm:shrink-0 sm:pt-0 sm:border-t-0 sm:border-l sm:pl-4 sm:flex-col sm:items-start sm:justify-center' : ''
        }`}
      >
        <cite className="not-italic min-w-0 flex-1 w-full">
          <a
            href={extract.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 max-w-full text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <svg
              className="w-3.5 h-3.5 text-zinc-500 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
              <path d="M2 12h20" />
            </svg>
            <span className="font-mono text-zinc-500 shrink-0">{extract.domain}</span>
            <span className="text-zinc-600 shrink-0">/</span>
            <span className="truncate">{extract.sourceTitle}</span>
            <svg
              className="w-3 h-3 text-zinc-500 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </a>
        </cite>
      </div>
    </article>
  );
}
