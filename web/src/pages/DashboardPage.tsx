import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ExtractCard } from '../features/workspace/ExtractCard';
import { ExtractDrawer } from '../features/workspace/ExtractDrawer';
import { MOCK_USER } from '../features/workspace/mockWorkspaceData';
import type {
  DrawerState,
  ViewMode,
  WorkspaceExtract,
  WorkspaceProject,
  WorkspaceUser,
} from '../features/workspace/types';
import { WorkspaceSidebar } from '../features/workspace/WorkspaceSidebar';
import { extractumApi } from '../shared/api/extractumApi';
import type { Paragraph, ParagraphContent } from '../shared/types/api';

interface DashboardPageProps {
  user?: WorkspaceUser;
  onLogout?: () => void;
}

const DEFAULT_SIDEBAR_WIDTH = 256;
const MIN_SIDEBAR_WIDTH = 200;
const MAX_SIDEBAR_WIDTH = 400;

const DEFAULT_DRAWER_WIDTH = 384;
const MIN_DRAWER_WIDTH = 320;
const MAX_DRAWER_WIDTH = 640;

const DEFAULT_CARD_WIDTH = 340;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'local.note';
  }
}

function parseParagraphContent(content: ParagraphContent): {
  quote: string;
  savedAt: string;
} {
  if (typeof content === 'string') {
    return {
      quote: content,
      savedAt: 'Saved',
    };
  }

  if (content && typeof content === 'object') {
    const record = content as Record<string, unknown>;
    const quote =
      typeof record.quote === 'string'
        ? record.quote
        : typeof record.text === 'string'
          ? record.text
          : JSON.stringify(content);
    const savedAt = typeof record.savedAt === 'string' ? record.savedAt : 'Saved';

    return { quote, savedAt };
  }

  return {
    quote: String(content ?? ''),
    savedAt: 'Saved',
  };
}

function mapParagraphToExtract(paragraph: Paragraph): WorkspaceExtract {
  const parsed = parseParagraphContent(paragraph.content);
  return {
    id: paragraph.id,
    projectId: paragraph.projectId,
    quote: parsed.quote,
    sourceUrl: paragraph.sourceLink,
    domain: extractDomain(paragraph.sourceLink),
    savedAt: parsed.savedAt,
  };
}

function computeLocalMatchScore(extract: WorkspaceExtract, query: string): number {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return 100;
  }

  let hits = 0;
  const quoteLower = extract.quote.toLowerCase();
  const domainLower = extract.domain.toLowerCase();

  for (const token of tokens) {
    if (quoteLower.includes(token)) {
      hits += 3;
    } else if (domainLower.includes(token)) {
      hits += 2;
    }
  }

  const maxScore = tokens.length * 3;
  return Math.min(99, Math.max(72, Math.round(70 + (hits / maxScore) * 29)));
}

export function DashboardPage({ user = MOCK_USER, onLogout }: DashboardPageProps) {
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [extracts, setExtracts] = useState<WorkspaceExtract[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [cardWidth, setCardWidth] = useState(DEFAULT_CARD_WIDTH);
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH);
  const [drawerWidth, setDrawerWidth] = useState(DEFAULT_DRAWER_WIDTH);
  const [resizingPane, setResizingPane] = useState<'sidebar' | 'drawer' | null>(null);
  const [drawerState, setDrawerState] = useState<DrawerState>({ mode: 'closed' });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [emptyProjectName, setEmptyProjectName] = useState('');
  const [isCreatingFirstProject, setIsCreatingFirstProject] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadWorkspace = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [loadedProjects, loadedParagraphs] = await Promise.all([
          extractumApi.projects.getAll(),
          extractumApi.paragraphs.getAll(),
        ]);

        if (isCancelled) {
          return;
        }

        const mappedProjects: WorkspaceProject[] = loadedProjects.map((project) => ({
          id: project.id,
          name: project.name,
        }));

        setProjects(mappedProjects);
        setExtracts(loadedParagraphs.map(mapParagraphToExtract));
        setActiveProjectId((prev) =>
          prev !== null && mappedProjects.some((project) => project.id === prev)
            ? prev
            : (mappedProjects[0]?.id ?? null)
        );
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : 'Failed to load workspace data'
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadWorkspace();

    return () => {
      isCancelled = true;
    };
  }, []);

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

  useEffect(() => {
    if (!resizingPane) {
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (resizingPane === 'sidebar') {
        setSidebarWidth(clamp(event.clientX, MIN_SIDEBAR_WIDTH, MAX_SIDEBAR_WIDTH));
      } else {
        setDrawerWidth(
          clamp(window.innerWidth - event.clientX, MIN_DRAWER_WIDTH, MAX_DRAWER_WIDTH)
        );
      }
    };

    const handleMouseUp = () => {
      setResizingPane(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingPane]);

  const projectMap = useMemo(() => {
    return Object.fromEntries(projects.map((project) => [project.id, project.name]));
  }, [projects]);

  const extractCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const item of extracts) {
      counts[item.projectId] = (counts[item.projectId] ?? 0) + 1;
    }
    return counts;
  }, [extracts]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const visibleExtracts = useMemo(() => {
    if (activeProjectId === null) {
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
          item.domain.toLowerCase().includes(trimmedQuery) ||
          item.sourceUrl.toLowerCase().includes(trimmedQuery)
        );
      })
      .map((item) => ({
        extract: item,
        matchScore: computeLocalMatchScore(item, trimmedQuery),
      }));
  }, [extracts, activeProjectId, trimmedQuery]);

  const activeProjectTitle =
    activeProjectId !== null
      ? (projectMap[activeProjectId] ?? 'Workspace')
      : 'Workspace';

  const inspectedExtract = useMemo(() => {
    if (drawerState.mode !== 'inspect') {
      return null;
    }
    return extracts.find((item) => item.id === drawerState.extractId) ?? null;
  }, [drawerState, extracts]);

  const handleCreateProject = async (name: string) => {
    setErrorMessage(null);
    try {
      const created = await extractumApi.projects.create({ name });
      setProjects((prev) => [...prev, { id: created.id, name: created.name }]);
      setActiveProjectId(created.id);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to create project'
      );
      throw error;
    }
  };

  const handleCreateFirstProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = emptyProjectName.trim();
    if (!trimmed || isCreatingFirstProject) {
      return;
    }
    setIsCreatingFirstProject(true);
    try {
      await handleCreateProject(trimmed);
      setEmptyProjectName('');
    } finally {
      setIsCreatingFirstProject(false);
    }
  };

  const handleDeleteExtract = async (extractId: number) => {
    setErrorMessage(null);
    try {
      await extractumApi.paragraphs.delete(extractId);
      setExtracts((prev) => prev.filter((item) => item.id !== extractId));
      if (drawerState.mode === 'inspect' && drawerState.extractId === extractId) {
        setDrawerState({ mode: 'closed' });
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to delete extract'
      );
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    setErrorMessage(null);
    try {
      await extractumApi.projects.delete(projectId);
      const remainingProjects = projects.filter((project) => project.id !== projectId);
      setProjects(remainingProjects);
      setExtracts((prev) => prev.filter((extract) => extract.projectId !== projectId));
      if (activeProjectId === projectId) {
        setActiveProjectId(remainingProjects[0]?.id ?? null);
      }
      if (
        drawerState.mode === 'inspect' &&
        extracts.some(
          (extract) =>
            extract.id === drawerState.extractId && extract.projectId === projectId
        )
      ) {
        setDrawerState({ mode: 'closed' });
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to delete project'
      );
    }
  };

  const handleSaveDetails = async (
    extractId: number,
    payload: {
      quote: string;
      sourceUrl: string;
    }
  ) => {
    const current = extracts.find((item) => item.id === extractId);
    if (!current) {
      return;
    }
    setErrorMessage(null);
    try {
      const updated = await extractumApi.paragraphs.update(extractId, {
        title: extractDomain(payload.sourceUrl),
        sourceLink: payload.sourceUrl,
        content: {
          quote: payload.quote,
          savedAt: current.savedAt,
        },
      });
      const mapped = mapParagraphToExtract(updated);
      setExtracts((prev) =>
        prev.map((item) => (item.id === extractId ? mapped : item))
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to save extract'
      );
      throw error;
    }
  };

  const handleCreateExtract = async (payload: {
    projectId: number;
    quote: string;
    sourceUrl: string;
  }) => {
    setErrorMessage(null);
    const savedAt = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    try {
      const created = await extractumApi.paragraphs.create({
        projectId: payload.projectId,
        title: extractDomain(payload.sourceUrl),
        sourceLink: payload.sourceUrl,
        content: {
          quote: payload.quote,
          savedAt,
        },
      });
      setExtracts((prev) => [mapParagraphToExtract(created), ...prev]);
      setActiveProjectId(created.projectId);
      setDrawerState({ mode: 'closed' });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to create extract'
      );
      throw error;
    }
  };

  return (
    <div
      className={`relative h-screen overflow-hidden flex bg-zinc-950 text-zinc-100 selection:bg-[#FFBF00]/20 selection:text-[#FFBF00] ${
        resizingPane ? 'select-none cursor-col-resize' : ''
      }`}
    >
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="ambient-accent absolute -top-32 left-1/3 h-72 w-[30rem] rounded-full bg-[#FFBF00]/[0.055] blur-3xl" />
        <div className="ambient-accent absolute -bottom-36 right-1/4 h-72 w-[28rem] rounded-full bg-[#FFBF00]/[0.04] blur-3xl [animation-delay:-4s]" />
      </div>

      <WorkspaceSidebar
        projects={projects}
        activeProjectId={activeProjectId}
        extractCounts={extractCounts}
        user={user}
        width={sidebarWidth}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectProject={setActiveProjectId}
        onCreateProject={handleCreateProject}
        onDeleteProject={handleDeleteProject}
        onLogout={onLogout}
      />

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        title="Drag to resize sidebar (double-click to reset)"
        onMouseDown={() => setResizingPane('sidebar')}
        onDoubleClick={() => setSidebarWidth(DEFAULT_SIDEBAR_WIDTH)}
        className="hidden lg:flex w-1.5 -ml-0.5 z-20 cursor-col-resize items-center justify-center group shrink-0"
      >
        <div
          className={`h-full w-px transition-colors ${
            resizingPane === 'sidebar'
              ? 'bg-[#FFBF00]'
              : 'bg-transparent group-hover:bg-[#FFBF00]/60'
          }`}
        />
      </div>

      <main className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3 shadow-[0_8px_24px_-20px_rgba(0,0,0,0.9)]">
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
            {activeProjectId !== null && (
              <span className="hidden sm:inline-flex items-center rounded-md border border-zinc-800 bg-zinc-900/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                {visibleExtracts.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-1 max-w-2xl justify-end">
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
                className="w-full rounded-lg border border-zinc-800/90 bg-zinc-900/60 pl-8 pr-8 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 shadow-inner shadow-black/10 transition-colors focus:border-[#FFBF00]/60 focus:outline-none focus:ring-2 focus:ring-[#FFBF00]/10"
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

            {viewMode === 'grid' && (
              <div
                className="hidden md:flex items-center gap-2 rounded-lg border border-zinc-800/90 bg-zinc-900/60 px-2.5 py-2 shrink-0"
                title="Adjust card width"
              >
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
                  <rect width="7" height="7" x="3" y="3" rx="1" />
                  <rect width="7" height="7" x="14" y="3" rx="1" />
                </svg>
                <input
                  type="range"
                  min={260}
                  max={520}
                  step={10}
                  value={cardWidth}
                  onChange={(event) => setCardWidth(Number(event.target.value))}
                  aria-label="Card size"
                  className="w-16 range-amber"
                />
              </div>
            )}

            <div
              role="group"
              aria-label="View mode"
                className="hidden sm:flex items-center rounded-lg border border-zinc-800/90 bg-zinc-900/60 p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-zinc-700/70 text-zinc-100 shadow-sm'
                    : 'text-zinc-500 hover:bg-zinc-800/60 hover:text-zinc-300'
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
                    ? 'bg-zinc-700/70 text-zinc-100 shadow-sm'
                    : 'text-zinc-500 hover:bg-zinc-800/60 hover:text-zinc-300'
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
              disabled={activeProjectId === null}
              onClick={() => setDrawerState({ mode: 'create' })}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100 text-zinc-950 hover:-translate-y-px hover:bg-white hover:shadow-lg hover:shadow-white/10 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <span>+ Add Extract</span>
            </button>

            <button
              type="button"
              disabled={activeProjectId === null}
              onClick={() => setDrawerState({ mode: 'craft' })}
              aria-label="Craft an extract"
              className="craft-button group relative shrink-0 inline-flex items-center gap-1.5 overflow-hidden rounded-lg border border-[#FFBF00]/60 bg-[#FFBF00] pl-2 pr-3 py-1.5 text-xs font-semibold tracking-wide text-zinc-950 shadow-[0_0_18px_-8px_rgba(255,191,0,0.8)] transition-all duration-200 hover:-translate-y-px hover:border-[#FFD34D] hover:bg-[#FFD34D] hover:shadow-[0_4px_22px_-8px_rgba(255,191,0,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBF00] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              <span
                aria-hidden="true"
                className="craft-icon flex h-4 w-4 items-center justify-center"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span>Craft</span>
            </button>
          </div>
        </header>

        {errorMessage && (
          <div className="shrink-0 border-b border-zinc-800 bg-zinc-900/90 px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-[#FFBF00]">{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="font-mono text-[11px] text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              dismiss
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 scrollbar-dark">
          {isLoading ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#FFBF00] animate-pulse" />
              <span className="font-mono text-xs text-zinc-400">Syncing workspace...</span>
            </div>
          ) : activeProjectId === null ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center px-4">
              <div className="w-12 h-12 rounded-2xl border border-[#FFBF00]/15 bg-gradient-to-br from-[#FFBF00]/10 to-zinc-900/80 flex items-center justify-center mb-4 shadow-lg shadow-black/10">
                <span className="font-mono text-xs font-semibold">
                  <span className="text-[#FFBF00]">[</span>
                  <span className="text-zinc-200 px-0.5">E</span>
                  <span className="text-[#FFBF00]">]</span>
                </span>
              </div>
              <h2 className="text-base font-semibold tracking-tight text-zinc-100">
                Create your first project
              </h2>
              <p className="mt-1.5 max-w-sm text-xs text-zinc-400 leading-relaxed">
                Organize captured quotes into isolated projects with source provenance.
              </p>
              <form
                onSubmit={handleCreateFirstProject}
                className="mt-5 flex items-center gap-2 w-full max-w-sm rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-2 shadow-xl shadow-black/10"
              >
                <input
                  type="text"
                  value={emptyProjectName}
                  onChange={(event) => setEmptyProjectName(event.target.value)}
                  placeholder="e.g. WebGPU Research"
                  disabled={isCreatingFirstProject}
                  className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00]/70 focus:outline-none focus:ring-2 focus:ring-[#FFBF00]/10"
                />
                <button
                  type="submit"
                  disabled={isCreatingFirstProject || !emptyProjectName.trim()}
                  className="shrink-0 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white disabled:opacity-40 px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Create
                </button>
              </form>
            </div>
          ) : visibleExtracts.length > 0 ? (
            <div
              style={
                viewMode === 'grid'
                  ? {
                      gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${cardWidth}px), 1fr))`,
                    }
                  : undefined
              }
              className={`enter-soft ${
                viewMode === 'grid' ? 'grid gap-4' : 'flex flex-col gap-3 max-w-4xl'
              }`}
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
            <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4">
              <div className="w-11 h-11 rounded-2xl border border-zinc-800 bg-zinc-900/70 flex items-center justify-center mb-3.5 shadow-lg shadow-black/10">
                <svg
                  className="w-4 h-4 text-zinc-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </div>
              <p className="text-sm font-semibold tracking-tight text-zinc-200">
                {trimmedQuery
                  ? `No extracts matching "${searchQuery}"`
                  : `${activeProjectTitle} is empty`}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {trimmedQuery
                  ? 'Try a different keyword or clear the filter.'
                  : 'Capture a paragraph from any page or add one manually.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  trimmedQuery ? setSearchQuery('') : setDrawerState({ mode: 'create' })
                }
                className="mt-3.5 rounded-md border border-zinc-800 bg-zinc-900/80 hover:border-zinc-700 px-3 py-1.5 font-mono text-xs text-[#FFBF00] transition-colors cursor-pointer"
              >
                {trimmedQuery ? 'Clear search filter' : '+ Add your first extract'}
              </button>
            </div>
          )}
        </div>
      </main>

      {drawerState.mode !== 'closed' && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize inspector panel"
          title="Drag to resize panel (double-click to reset)"
          onMouseDown={() => setResizingPane('drawer')}
          onDoubleClick={() => setDrawerWidth(DEFAULT_DRAWER_WIDTH)}
          className="hidden xl:flex w-1.5 -mr-0.5 z-20 cursor-col-resize items-center justify-center group shrink-0"
        >
          <div
            className={`h-full w-px transition-colors ${
              resizingPane === 'drawer'
                ? 'bg-[#FFBF00]'
                : 'bg-transparent group-hover:bg-[#FFBF00]/60'
            }`}
          />
        </div>
      )}

      <ExtractDrawer
        drawerState={drawerState}
        projects={projects}
        activeProjectId={activeProjectId}
        extract={inspectedExtract}
        width={drawerWidth}
        onClose={() => setDrawerState({ mode: 'closed' })}
        onSaveDetails={handleSaveDetails}
        onCreateExtract={handleCreateExtract}
      />
    </div>
  );
}

export default DashboardPage;
