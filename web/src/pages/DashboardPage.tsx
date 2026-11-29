import { useEffect, useMemo, useRef, useState } from 'react';
import { ExtractCard } from '../features/workspace/ExtractCard';
import { ExtractDrawer } from '../features/workspace/ExtractDrawer';
import {
  INITIAL_EXTRACTS,
  INITIAL_PROJECTS,
  MOCK_USER,
} from '../features/workspace/mockWorkspaceData';
import type {
  DrawerState,
  ViewMode,
  WorkspaceExtract,
  WorkspaceProject,
  WorkspaceUser,
} from '../features/workspace/types';
import { WorkspaceSidebar } from '../features/workspace/WorkspaceSidebar';

interface DashboardPageProps {
  user?: WorkspaceUser;
  onLogout?: () => void;
}

function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'local.note';
  }
}

function computeLocalMatchScore(extract: WorkspaceExtract, query: string): number {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return 100;
  }

  let hits = 0;
  const quoteLower = extract.quote.toLowerCase();
  const titleLower = extract.sourceTitle.toLowerCase();
  const tagsLower = extract.tags.join(' ').toLowerCase();

  for (const token of tokens) {
    if (quoteLower.includes(token)) {
      hits += 3;
    } else if (titleLower.includes(token) || tagsLower.includes(token)) {
      hits += 2;
    } else if (extract.notes.toLowerCase().includes(token)) {
      hits += 1;
    }
  }

  const maxScore = tokens.length * 3;
  return Math.min(99, Math.max(72, Math.round(70 + (hits / maxScore) * 29)));
}

export function DashboardPage({ user = MOCK_USER, onLogout }: DashboardPageProps) {
  const [projects, setProjects] = useState<WorkspaceProject[]>(INITIAL_PROJECTS);
  const [extracts, setExtracts] = useState<WorkspaceExtract[]>(INITIAL_EXTRACTS);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    INITIAL_PROJECTS[0]?.id ?? ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [drawerState, setDrawerState] = useState<DrawerState>({ mode: 'closed' });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const projectMap = useMemo(() => {
    return Object.fromEntries(projects.map((project) => [project.id, project.name]));
  }, [projects]);

  const extractCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of extracts) {
      counts[item.projectId] = (counts[item.projectId] ?? 0) + 1;
    }
    return counts;
  }, [extracts]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const visibleExtracts = useMemo(() => {
    if (!activeProjectId) {
      return [];
    }

    const scoped = extracts.filter((item) => item.projectId === activeProjectId);

    if (!trimmedQuery) {
      return scoped.map((item) => ({ extract: item, matchScore: undefined }));
    }

    return scoped
      .filter((item) => {
        return (
          item.quote.toLowerCase().includes(trimmedQuery) ||
          item.sourceTitle.toLowerCase().includes(trimmedQuery) ||
          item.domain.toLowerCase().includes(trimmedQuery) ||
          item.notes.toLowerCase().includes(trimmedQuery) ||
          item.tags.some((tag) => tag.toLowerCase().includes(trimmedQuery))
        );
      })
      .map((item) => ({
        extract: item,
        matchScore: computeLocalMatchScore(item, trimmedQuery),
      }));
  }, [extracts, activeProjectId, trimmedQuery]);

  const activeProjectTitle = activeProjectId
    ? (projectMap[activeProjectId] ?? 'Workspace')
    : 'Workspace';

  const inspectedExtract = useMemo(() => {
    if (drawerState.mode !== 'inspect') {
      return null;
    }
    return extracts.find((item) => item.id === drawerState.extractId) ?? null;
  }, [drawerState, extracts]);

  const handleCreateProject = (name: string) => {
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    setProjects((prev) => [...prev, { id, name }]);
    setActiveProjectId(id);
  };

  const handleDeleteExtract = (extractId: string) => {
    setExtracts((prev) => prev.filter((item) => item.id !== extractId));
    if (drawerState.mode === 'inspect' && drawerState.extractId === extractId) {
      setDrawerState({ mode: 'closed' });
    }
  };

  const handleSaveDetails = (extractId: string, notes: string, tags: string[]) => {
    setExtracts((prev) =>
      prev.map((item) => (item.id === extractId ? { ...item, notes, tags } : item))
    );
  };

  const handleCreateExtract = (payload: {
    projectId: string;
    quote: string;
    sourceTitle: string;
    sourceUrl: string;
    tags: string[];
    notes: string;
  }) => {
    const newExtract: WorkspaceExtract = {
      id: `ext-${Date.now()}`,
      projectId: payload.projectId,
      quote: payload.quote,
      sourceTitle: payload.sourceTitle,
      sourceUrl: payload.sourceUrl,
      domain: extractDomain(payload.sourceUrl),
      savedAt: 'Just now',
      tags: payload.tags.length > 0 ? payload.tags : ['captured'],
      notes: payload.notes,
    };

    setExtracts((prev) => [newExtract, ...prev]);
    setDrawerState({ mode: 'closed' });
  };

  return (
    <div className="h-screen overflow-hidden flex bg-zinc-950 text-zinc-100 selection:bg-[#FFBF00]/20 selection:text-[#FFBF00]">
      <WorkspaceSidebar
        projects={projects}
        activeProjectId={activeProjectId}
        extractCounts={extractCounts}
        user={user}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectProject={setActiveProjectId}
        onCreateProject={handleCreateProject}
        onLogout={onLogout}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 shrink-0 border-b border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open projects sidebar"
              className="lg:hidden p-1.5 rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-zinc-100 cursor-pointer shrink-0"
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
                <line x1="3" x2="21" y1="6" y2="6" />
                <line x1="3" x2="21" y1="12" y2="12" />
                <line x1="3" x2="21" y1="18" y2="18" />
              </svg>
            </button>

            <h1 className="text-sm font-semibold tracking-tight text-zinc-100 truncate">
              {activeProjectTitle}
            </h1>
            {activeProjectId && (
              <span className="hidden sm:inline-block font-mono text-[11px] text-zinc-500">
                {visibleExtracts.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-1 max-w-xl justify-end">
            <div className="relative flex-1 max-w-xs sm:max-w-sm">
              <svg
                className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Semantic search (Cmd+K)..."
                aria-label="Search extracts"
                className="w-full rounded-md border border-zinc-800 bg-zinc-900/70 pl-8 pr-8 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-700 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-zinc-400 hover:text-zinc-100 cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="View mode"
              className="hidden sm:flex items-center rounded-md border border-zinc-800 bg-zinc-900/70 p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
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
                  <rect width="7" height="7" x="3" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="14" rx="1" />
                  <rect width="7" height="7" x="3" y="14" rx="1" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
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
                  <line x1="8" x2="21" y1="6" y2="6" />
                  <line x1="8" x2="21" y1="12" y2="12" />
                  <line x1="8" x2="21" y1="18" y2="18" />
                  <line x1="3" x2="3.01" y1="6" y2="6" />
                  <line x1="3" x2="3.01" y1="12" y2="12" />
                  <line x1="3" x2="3.01" y1="18" y2="18" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              disabled={!activeProjectId}
              onClick={() => setDrawerState({ mode: 'create' })}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-md bg-zinc-100 text-zinc-950 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            >
              <span>+ Add Extract</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-dark">
          {!activeProjectId ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm text-zinc-400">
                No project selected. Create a project in the sidebar to start capturing extracts.
              </p>
            </div>
          ) : visibleExtracts.length > 0 ? (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
                  : 'flex flex-col gap-3 max-w-4xl'
              }
            >
              {visibleExtracts.map(({ extract, matchScore }) => (
                <ExtractCard
                  key={extract.id}
                  extract={extract}
                  viewMode={viewMode}
                  matchScore={matchScore}
                  isSelected={
                    drawerState.mode === 'inspect' && drawerState.extractId === extract.id
                  }
                  onInspect={(extractId) => setDrawerState({ mode: 'inspect', extractId })}
                  onDelete={handleDeleteExtract}
                />
              ))}
            </div>
          ) : (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm text-zinc-400">
                {trimmedQuery
                  ? `No extracts matching "${searchQuery}"`
                  : 'No extracts in this project yet.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  trimmedQuery ? setSearchQuery('') : setDrawerState({ mode: 'create' })
                }
                className="mt-2.5 font-mono text-xs text-[#FFBF00] hover:underline cursor-pointer"
              >
                {trimmedQuery ? 'Clear search filter' : '+ Add your first extract'}
              </button>
            </div>
          )}
        </div>
      </main>

      <ExtractDrawer
        drawerState={drawerState}
        projects={projects}
        activeProjectId={activeProjectId}
        extract={inspectedExtract}
        onClose={() => setDrawerState({ mode: 'closed' })}
        onSaveDetails={handleSaveDetails}
        onCreateExtract={handleCreateExtract}
      />
    </div>
  );
}

export default DashboardPage;
