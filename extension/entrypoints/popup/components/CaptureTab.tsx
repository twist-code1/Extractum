import { useState, type FormEvent } from 'react';
import { extractDomain, type PopupProject } from '../types';

interface CaptureTabProps {
  projects: PopupProject[];
  selectedProjectId: number | null;
  sourceUrl: string;
  quote: string;
  savedNotice: string | null;
  parsing: boolean;
  parseError: string | null;
  onChangeSourceUrl: (url: string) => void;
  onChangeQuote: (quote: string) => void;
  onSelectProject: (projectId: number) => void;
  onCreateProject: (name: string) => void;
  onSaveExtract: (event: FormEvent<HTMLFormElement>) => void;
  onSiteParse: () => void;
}

export function CaptureTab({
  projects,
  selectedProjectId,
  sourceUrl,
  quote,
  savedNotice,
  parsing,
  parseError,
  onChangeSourceUrl,
  onChangeQuote,
  onSelectProject,
  onCreateProject,
  onSaveExtract,
  onSiteParse
}: CaptureTabProps) {
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) ?? projects[0];

  const handleAddProject = () => {
    const trimmed = newProjectName.trim();
    if (!trimmed) {
      return;
    }
    onCreateProject(trimmed);
    setNewProjectName('');
    setIsAddingProject(false);
  };

  return (
    <form onSubmit={onSaveExtract} className="ext-main scrollbar-dark">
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
              onChangeQuote(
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
          onChange={(event) => onChangeSourceUrl(event.target.value)}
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
                onClick={() => onSelectProject(project.id)}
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
                  handleAddProject();
                }
              }}
              placeholder="Project name..."
              autoFocus
              className="ext-input"
            />
            <button
              type="button"
              onClick={handleAddProject}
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
              onClick={() => onChangeQuote('')}
              className="ext-link-btn"
            >
              Clear
            </button>
          )}
        </div>
        <textarea
          id="popup-quote"
          value={quote}
          onChange={(event) => onChangeQuote(event.target.value)}
          placeholder="Highlight text on any page or paste an excerpt here..."
          className="ext-textarea scrollbar-dark"
          style={{ flex: 1, minHeight: 110 }}
        />
      </div>

      <button type="submit" disabled={!quote.trim() || !selectedProject} className="ext-btn-primary">
        <span>Save to {selectedProject?.name ?? 'Project'}</span>
      </button>
      <button
        type="button"
        disabled={parsing}
        className="ext-btn-primary"
        onClick={onSiteParse}
      >
        <span>{parsing ? 'Extracting...' : 'Extract the information from this site'}</span>
      </button>

{parseError && <div role="alert">{parseError}</div>}

      {savedNotice && <div className="ext-saved-toast">{savedNotice}</div>}
    </form>
  );
}
