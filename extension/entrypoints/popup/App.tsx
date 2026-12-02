import { useMemo, useState, type FormEvent } from 'react';
import './App.css';

interface PopupProject {
  id: string;
  name: string;
}

interface PopupExtract {
  id: string;
  projectId: string;
  quote: string;
  sourceUrl: string;
  domain: string;
}

type PopupTab = 'capture' | 'saved';

const INITIAL_PROJECTS: PopupProject[] = [
  { id: 'webgpu-ai', name: 'WebGPU & Local AI' },
  { id: 'backend', name: 'Backend Architecture' },
  { id: 'research', name: 'Research Notes' },
];

const INITIAL_EXTRACTS: PopupExtract[] = [];

function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'current.tab';
  }
}

function App() {
  const [activeTab, setActiveTab] = useState<PopupTab>('capture');
  const [projects, setProjects] = useState<PopupProject[]>(INITIAL_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    INITIAL_PROJECTS[0]?.id ?? ''
  );
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const [sourceUrl, setSourceUrl] = useState('https://webgpu.org/specs/compute-pipelines');
  const [quote, setQuote] = useState('');
  const [extracts, setExtracts] = useState<PopupExtract[]>(INITIAL_EXTRACTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? projects[0],
    [projects, selectedProjectId]
  );

  const projectExtracts = useMemo(() => {
    const scoped = extracts.filter((item) => item.projectId === selectedProjectId);
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return scoped;
    }
    return scoped.filter(
      (item) =>
        item.quote.toLowerCase().includes(query) ||
        item.domain.toLowerCase().includes(query) ||
        item.sourceUrl.toLowerCase().includes(query)
    );
  }, [extracts, selectedProjectId, searchQuery]);

  const handleCreateProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) {
      return;
    }
    const id = `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    setProjects((prev) => [...prev, { id, name: trimmed }]);
    setSelectedProjectId(id);
    setNewProjectName('');
    setIsAddingProject(false);
  };

  const handleSaveExtract = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuote = quote.trim();
    if (!trimmedQuote || !selectedProject) {
      return;
    }

    const newItem: PopupExtract = {
      id: `ext-${Date.now()}`,
      projectId: selectedProject.id,
      quote: trimmedQuote,
      sourceUrl: sourceUrl.trim() || 'https://extractum.dev',
      domain: extractDomain(sourceUrl.trim()),
    };

    setExtracts((prev) => [newItem, ...prev]);
    setQuote('');
    setSavedNotice(`Saved to ${selectedProject.name}`);
    window.setTimeout(() => setSavedNotice(null), 1800);
  };

  const handleCopy = async (item: PopupExtract) => {
    try {
      await navigator.clipboard.writeText(item.quote);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1400);
    } catch {
      setCopiedId(null);
    }
  };

  const handleDelete = (id: string) => {
    setExtracts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="ext-shell">
      <div className="ext-glow-top" aria-hidden="true" />
      <div className="ext-glow-bottom" aria-hidden="true" />

      <header className="ext-header">
        <div className="ext-brand">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="4 5 20 18"
            fill="none"
            width="20"
            height="20"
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
          <span className="ext-brand-title">Extractum</span>
          <span className="ext-version">v0.1</span>
        </div>

        <div className="ext-status-pill">
          <span className="ext-amber-dot" aria-hidden="true" />
          <span>Ready</span>
        </div>
      </header>

      <div className="ext-tabs-bar">
        <div className="ext-tabs" role="tablist" aria-label="Extension mode">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'capture'}
            onClick={() => setActiveTab('capture')}
            className={`ext-tab-btn ${activeTab === 'capture' ? 'is-active' : ''}`}
          >
            <span>Capture</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            onClick={() => setActiveTab('saved')}
            className={`ext-tab-btn ${activeTab === 'saved' ? 'is-active' : ''}`}
          >
            <span>Saved</span>
            {extracts.length > 0 && (
              <span className="ext-tab-count">{extracts.length}</span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'capture' ? (
        <form onSubmit={handleSaveExtract} className="ext-main scrollbar-dark">
          <div>
            <div className="ext-section-label-row">
              <span className="ext-section-label">Source Page</span>
            </div>
            <div className="ext-source-box">
              <div className="ext-source-info">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#71717a"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
                <span className="ext-source-domain">{extractDomain(sourceUrl)}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setQuote(
                    'Compute shaders in WebGPU allow quantized embedding models to execute directly in VRAM without leaving the browser sandbox.'
                  )
                }
                className="ext-link-btn"
              >
                + Sample text
              </button>
            </div>
            <input
              type="url"
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              placeholder="https://example.com/article"
              aria-label="Source URL"
              className="ext-input ext-input-mono"
              style={{ marginTop: 6 }}
            />
          </div>

          <div>
            <div className="ext-section-label-row">
              <span className="ext-section-label">Project</span>
              <button
                type="button"
                onClick={() => setIsAddingProject((prev) => !prev)}
                className="ext-link-btn"
              >
                {isAddingProject ? 'Cancel' : '+ New Project'}
              </button>
            </div>

            <div className="ext-projects-list">
              {projects.map((project) => {
                const isActive = project.id === selectedProjectId;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`ext-project-chip ${isActive ? 'is-active' : ''}`}
                  >
                    <span className="ext-chip-dot" aria-hidden="true" />
                    <span>{project.name}</span>
                  </button>
                );
              })}
            </div>

            {isAddingProject && (
              <div className="ext-inline-form">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(event) => setNewProjectName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      handleCreateProject(
                        event as unknown as FormEvent<HTMLFormElement>
                      );
                    }
                  }}
                  placeholder="Project name..."
                  autoFocus
                  className="ext-input"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleCreateProject({
                      preventDefault: () => {},
                    } as FormEvent<HTMLFormElement>)
                  }
                  className="ext-btn-secondary"
                >
                  Add
                </button>
              </div>
            )}
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div className="ext-section-label-row">
              <label htmlFor="popup-quote" className="ext-section-label">
                Selected Excerpt
              </label>
              {quote && (
                <button
                  type="button"
                  onClick={() => setQuote('')}
                  className="ext-link-btn"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="popup-quote"
              value={quote}
              onChange={(event) => setQuote(event.target.value)}
              placeholder="Highlight text on any page or paste an excerpt here..."
              className="ext-textarea scrollbar-dark"
              style={{ flex: 1, minHeight: 110 }}
            />
          </div>

          <button
            type="submit"
            disabled={!quote.trim()}
            className="ext-btn-primary"
          >
            <span>Save to {selectedProject?.name ?? 'Project'}</span>
          </button>

          {savedNotice && <div className="ext-saved-toast">{savedNotice}</div>}
        </form>
      ) : (
        <div className="ext-main scrollbar-dark">
          <div className="ext-search-wrap">
            <svg
              className="ext-search-icon"
              width="13"
              height="13"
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
              placeholder={`Search in ${selectedProject?.name ?? 'project'}...`}
              aria-label="Search saved extracts"
              className="ext-input ext-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="ext-search-clear"
              >
                ×
              </button>
            )}
          </div>

          {projectExtracts.length > 0 ? (
            projectExtracts.map((item) => (
              <article key={item.id} className="ext-card">
                <p className="ext-card-quote">“{item.quote}”</p>
                <div className="ext-card-footer">
                  <div className="ext-card-meta">
                    <span className="ext-card-domain">{item.domain}</span>
                    {searchQuery.trim() && (
                      <span className="ext-match-badge">96% match</span>
                    )}
                  </div>
                  <div className="ext-card-actions">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      title="Copy quote"
                      aria-label="Copy quote"
                      className="ext-icon-btn"
                    >
                      {copiedId === item.id ? (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#FFBF00"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        <svg
                          width="12"
                          height="12"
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
                      onClick={() => handleDelete(item.id)}
                      title="Delete extract"
                      aria-label="Delete extract"
                      className="ext-icon-btn"
                    >
                      <svg
                        width="12"
                        height="12"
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
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="ext-empty">
              <p className="ext-empty-title">
                {searchQuery.trim()
                  ? `No extracts matching "${searchQuery}"`
                  : `No extracts in ${selectedProject?.name ?? 'this project'} yet`}
              </p>
              <p className="ext-empty-sub">
                Switch to Capture to save a highlighted paragraph.
              </p>
            </div>
          )}
        </div>
      )}

      <footer className="ext-footer">
        <span>Local-first • 0ms cloud</span>
        <span>
          {projectExtracts.length} {projectExtracts.length === 1 ? 'extract' : 'extracts'}
        </span>
      </footer>
    </div>
  );
}

export default App;
