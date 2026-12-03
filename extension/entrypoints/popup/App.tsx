import { useMemo, useState, type FormEvent } from 'react';
import { CaptureTab } from './components/CaptureTab';
import { PopupHeader } from './components/PopupHeader';
import { PopupTabs } from './components/PopupTabs';
import { SavedTab } from './components/SavedTab';
import {
  extractDomain,
  INITIAL_PROJECTS,
  type PopupExtract,
  type PopupProject,
  type PopupTab,
} from './types';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState<PopupTab>('capture');
  const [projects, setProjects] = useState<PopupProject[]>(INITIAL_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    INITIAL_PROJECTS[0]?.id ?? ''
  );
  const [sourceUrl, setSourceUrl] = useState('https://webgpu.org/specs/compute-pipelines');
  const [quote, setQuote] = useState('');
  const [extracts, setExtracts] = useState<PopupExtract[]>([]);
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

  const handleCreateProject = (name: string) => {
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    setProjects((prev) => [...prev, { id, name }]);
    setSelectedProjectId(id);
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

      <PopupHeader />

      <PopupTabs
        activeTab={activeTab}
        savedCount={extracts.length}
        onChangeTab={setActiveTab}
      />

      {activeTab === 'capture' ? (
        <CaptureTab
          projects={projects}
          selectedProjectId={selectedProjectId}
          sourceUrl={sourceUrl}
          quote={quote}
          savedNotice={savedNotice}
          onChangeSourceUrl={setSourceUrl}
          onChangeQuote={setQuote}
          onSelectProject={setSelectedProjectId}
          onCreateProject={handleCreateProject}
          onSaveExtract={handleSaveExtract}
        />
      ) : (
        <SavedTab
          projectName={selectedProject?.name ?? 'project'}
          extracts={projectExtracts}
          searchQuery={searchQuery}
          copiedId={copiedId}
          onChangeSearch={setSearchQuery}
          onCopy={handleCopy}
          onDelete={handleDelete}
        />
      )}

      <footer className="ext-footer">
        <span>Local-first • 0ms cloud</span>
        <span>
          {projectExtracts.length}{' '}
          {projectExtracts.length === 1 ? 'extract' : 'extracts'}
        </span>
      </footer>
    </div>
  );
}

export default App;
