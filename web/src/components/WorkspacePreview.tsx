import { useMemo, useState } from 'react';
import { PREVIEW_PROJECTS, type WorkspaceProject } from '../data/previewData';

interface WorkspacePreviewProps {
  className?: string;
}

export function WorkspacePreview({ className = '' }: WorkspacePreviewProps) {
  const [activeProjectId, setActiveProjectId] = useState<string>(PREVIEW_PROJECTS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const activeProject: WorkspaceProject = useMemo(() => {
    return (
      PREVIEW_PROJECTS.find((project) => project.id === activeProjectId) ?? PREVIEW_PROJECTS[0]
    );
  }, [activeProjectId]);

  const filteredExcerpts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return activeProject.excerpts;
    }

    return activeProject.excerpts.filter((excerpt) => {
      return (
        excerpt.quote.toLowerCase().includes(query) ||
        excerpt.sourceTitle.toLowerCase().includes(query) ||
        excerpt.domain.toLowerCase().includes(query) ||
        excerpt.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });
  }, [activeProject, searchQuery]);

  return (
    <section
      aria-label="Interactive workspace preview"
      className={`rounded-xl border border-zinc-800 bg-zinc-900/60 flex flex-col overflow-hidden ${className}`}
    >
      <div className="h-9 shrink-0 border-b border-zinc-800 bg-zinc-950/70 px-3 sm:px-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
          </div>
          <span className="font-mono text-[10px] sm:text-[11px] text-zinc-400 tracking-tight truncate">
            extractum // workspace
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] text-zinc-400 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FFBF00]" aria-hidden="true" />
          <span>WebGPU Ready</span>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        <aside className="md:w-52 lg:w-60 shrink-0 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950/40 p-2 sm:p-2.5 flex flex-col">
          <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Projects
          </div>

          <nav
            aria-label="Sample projects"
            className="mt-1 flex md:flex-col gap-1.5 md:gap-1 overflow-x-auto md:overflow-x-visible pb-0.5 md:pb-0 scrollbar-dark"
          >
            {PREVIEW_PROJECTS.map((project) => {
              const isActive = project.id === activeProject.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setActiveProjectId(project.id)}
                  className={`group flex items-center justify-between gap-2 rounded-md px-3 py-2 md:px-2.5 md:py-1.5 text-left text-xs transition-colors cursor-pointer shrink-0 md:shrink whitespace-nowrap ${
                    isActive
                      ? 'bg-zinc-900 text-zinc-100 border border-zinc-800'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isActive ? 'bg-[#FFBF00]' : 'bg-zinc-700 group-hover:bg-zinc-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{project.name}</span>
                  </span>
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      isActive ? 'text-[#FFBF00]' : 'text-zinc-500'
                    }`}
                  >
                    {project.excerptCount}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex mt-auto pt-2.5 border-t border-zinc-800/70 px-2 items-center justify-between font-mono text-[10px] text-zinc-500">
            <span>dim: 384</span>
            <span>0ms cloud</span>
          </div>
        </aside>

        <div className="flex-1 min-h-0 flex flex-col bg-zinc-950/20">
          <div className="shrink-0 border-b border-zinc-800 px-3 sm:px-3.5 py-2.5 sm:py-2 flex items-center gap-2.5">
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
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Semantic filter in "${activeProject.name}"...`}
              aria-label="Filter saved excerpts"
              className="w-full min-w-0 bg-transparent text-sm sm:text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-mono text-[10px] text-zinc-400 hover:text-zinc-200 px-2 py-1 sm:px-1.5 sm:py-0.5 rounded border border-zinc-800 bg-zinc-900 cursor-pointer shrink-0"
              >
                clear
              </button>
            )}
            <span className="font-mono text-[10px] text-zinc-500 shrink-0">
              {filteredExcerpts.length}/{activeProject.excerpts.length}
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-3.5 space-y-2.5 scrollbar-dark">
            {filteredExcerpts.length > 0 ? (
              filteredExcerpts.map((excerpt) => (
                <article
                  key={excerpt.id}
                  className="rounded-lg border border-zinc-800/90 border-l-2 border-l-[#FFBF00] bg-zinc-900/60 p-3 hover:border-zinc-700/90 transition-colors"
                >
                  <p className="text-[13px] sm:text-xs lg:text-[13px] leading-relaxed text-zinc-200">
                    “{excerpt.quote}”
                  </p>

                  <div className="mt-2.5 sm:mt-2 flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
                    <cite className="not-italic w-full sm:w-auto min-w-0 flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <a
                        href={excerpt.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 min-w-0 max-w-full hover:text-zinc-200 transition-colors"
                      >
                        <span className="font-mono text-zinc-500 shrink-0">{excerpt.domain}</span>
                        <span className="text-zinc-600 shrink-0">/</span>
                        <span className="truncate">{excerpt.sourceTitle}</span>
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

                    <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#FFBF00]/10 text-[#FFBF00] border border-[#FFBF00]/25">
                      {excerpt.matchScore}% match
                    </span>
                  </div>
                </article>
              ))
            ) : (
              <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center px-4">
                <p className="text-xs text-zinc-400">
                  No excerpts matching <span className="font-mono text-zinc-200">“{searchQuery}”</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 font-mono text-[11px] text-[#FFBF00] hover:underline cursor-pointer"
                >
                  Reset filter
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
