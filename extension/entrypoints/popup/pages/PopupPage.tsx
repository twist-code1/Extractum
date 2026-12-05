import { CaptureTab } from '../components/CaptureTab';
import { PopupHeader } from '../components/PopupHeader';
import { PopupTabs } from '../components/PopupTabs';
import { SavedTab } from '../components/SavedTab';
import { usePopupController } from '../hooks/usePopupController';

export function PopupPage() {
  const controller = usePopupController();
  const {
    activeTab, setActiveTab, projects, selectedProjectId, setSelectedProjectId,
    sourceUrl, setSourceUrl, quote, setQuote, extracts, searchQuery, setSearchQuery,
    savedNotice, copiedId, parsing, parseError, dataError, selectedProject, projectExtracts,
    handleCreateProject, handleSaveExtract, handleCopy, handleSiteParse, handleDelete,
  } = controller;

  return (
    <div className="ext-shell">
      <div className="ext-glow-top" aria-hidden="true" />
      <div className="ext-glow-bottom" aria-hidden="true" />
      <PopupHeader />
      {dataError && <div className="ext-error" role="alert">{dataError}</div>}
      <PopupTabs activeTab={activeTab} savedCount={extracts.length} onChangeTab={setActiveTab} />
      {activeTab === 'capture' ? (
        <CaptureTab projects={projects} selectedProjectId={selectedProjectId} sourceUrl={sourceUrl}
          quote={quote} savedNotice={savedNotice} parsing={parsing} parseError={parseError}
          onChangeSourceUrl={setSourceUrl} onChangeQuote={setQuote} onSelectProject={setSelectedProjectId}
          onCreateProject={handleCreateProject} onSaveExtract={handleSaveExtract} onSiteParse={handleSiteParse} />
      ) : (
        <SavedTab projectName={selectedProject?.name ?? 'project'} extracts={projectExtracts}
          searchQuery={searchQuery} copiedId={copiedId} onChangeSearch={setSearchQuery}
          onCopy={handleCopy} onDelete={handleDelete} />
      )}
      <footer className="ext-footer">
        <span>Synced to your account</span>
        <span>{projectExtracts.length} {projectExtracts.length === 1 ? 'extract' : 'extracts'}</span>
      </footer>
    </div>
  );
}
