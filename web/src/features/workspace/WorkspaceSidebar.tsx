import { useState, type CSSProperties, type FormEvent } from 'react';
import type { WorkspaceProject, WorkspaceUser } from './types';

interface WorkspaceSidebarProps {
  projects: WorkspaceProject[];
  activeProjectId: number | null;
  extractCounts: Record<number, number>;
  user: WorkspaceUser;
  width: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectProject: (projectId: number) => void;
  onCreateProject: (name: string) => Promise<void> | void;
  onDeleteProject: (projectId: number) => Promise<void> | void;
  onLogout?: () => void;
}

export function WorkspaceSidebar({
  projects,
  activeProjectId,
  extractCounts,
  user,
  width,
  isMobileOpen,
  onCloseMobile,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  onLogout,
}: WorkspaceSidebarProps) {
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      await onCreateProject(trimmed);
      setNewProjectName('');
      setIsAddingProject(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelect = (projectId: number) => {
    onSelectProject(projectId);
    onCloseMobile();
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-zinc-950/80 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        style={{ '--sidebar-width': `${width}px` } as CSSProperties}
        className={`fixed inset-y-0 left-0 z-40 w-72 lg:w-[var(--sidebar-width)] shrink-0 border-r border-zinc-800/90 bg-zinc-950 lg:bg-zinc-900/50 flex flex-col justify-between transition-transform duration-150 lg:static lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-14 shrink-0 px-4 border-b border-zinc-800 flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5 select-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="4 5 20 18"
                fill="none"
                className="w-6 h-6 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M8.5 7.5H6V20.5H8.5"
                  stroke="#FFBF00"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M19.5 7.5H22V20.5H19.5"
                  stroke="#FFBF00"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M16.5 9.5H11.5V18.5H16.5M11.5 14H15.5"
                  stroke="#f4f4f5"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-sm font-semibold tracking-tight text-zinc-100">
                Extractum
              </span>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="lg:hidden p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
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

          <div className="flex-1 overflow-y-auto p-3 scrollbar-dark">
            <div className="flex items-center justify-between px-2 mb-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Projects
              </span>
              <button
                type="button"
                onClick={() => setIsAddingProject((prev) => !prev)}
                className="font-mono text-[10px] text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                {isAddingProject ? 'Cancel' : '+ New Project'}
              </button>
            </div>

            {isAddingProject && (
              <form onSubmit={handleSubmit} className="mb-2 px-1">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(event) => setNewProjectName(event.target.value)}
                  placeholder="Project name..."
                  disabled={isSubmitting}
                  autoFocus
                  className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FFBF00] focus:outline-none disabled:opacity-50"
                />
              </form>
            )}

            {projects.length > 0 ? (
              <nav aria-label="Workspace projects" className="space-y-0.5">
                {projects.map((project) => {
                  const isActive = activeProjectId === project.id;
                  const count = extractCounts[project.id] ?? 0;
                  return (
                    <div
                      key={project.id}
                      className="group flex items-center gap-1"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelect(project.id)}
                        className={`min-w-0 flex-1 flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-[#FFBF00]/[0.12] to-zinc-800/70 text-zinc-100 border border-[#FFBF00]/25 shadow-[inset_2px_0_0_#FFBF00]'
                            : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-200 ${
                              isActive ? 'bg-[#FFBF00] shadow-[0_0_8px_#FFBF00]' : 'bg-zinc-700'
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
                          {count}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete “${project.name}” and all its extracts?`)) {
                            void onDeleteProject(project.id);
                          }
                        }}
                        title={`Delete ${project.name}`}
                        aria-label={`Delete ${project.name}`}
                        className="shrink-0 rounded p-1 text-zinc-500 hover:text-red-300 focus-visible:text-red-300 opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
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
                  );
                })}
              </nav>
            ) : (
              <p className="px-2 py-3 text-xs text-zinc-500">
                No projects yet.
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t border-zinc-800 p-3 space-y-2.5">
          <div className="flex items-center gap-2 px-2 py-1 rounded-md border border-zinc-800 bg-zinc-950/70">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFBF00] shrink-0" aria-hidden="true" />
            <span className="font-mono text-[11px] text-zinc-300 truncate">
              WebGPU Engine: Ready
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg border border-[#FFBF00]/20 bg-[#FFBF00]/[0.08] flex items-center justify-center font-mono text-[11px] font-medium text-[#FFBF00] shrink-0">
                {user.initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-zinc-200 truncate">{user.name}</p>
                <p className="font-mono text-[10px] text-zinc-500 truncate">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              title="Log out"
              aria-label="Log out"
              className="p-1.5 rounded-md border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-colors cursor-pointer shrink-0"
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
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" x2="9" y1="12" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
