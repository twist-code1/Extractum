import type { PopupTab } from '../types';

interface PopupTabsProps {
  activeTab: PopupTab;
  savedCount: number;
  onChangeTab: (tab: PopupTab) => void;
}

export function PopupTabs({ activeTab, savedCount, onChangeTab }: PopupTabsProps) {
  return (
    <div className="ext-tabs-bar">
      <div className="ext-tabs" role="tablist" aria-label="Extension mode">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'capture'}
          onClick={() => onChangeTab('capture')}
          className={`ext-tab-btn ${activeTab === 'capture' ? 'is-active' : ''}`}
        >
          <span>Capture</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'saved'}
          onClick={() => onChangeTab('saved')}
          className={`ext-tab-btn ${activeTab === 'saved' ? 'is-active' : ''}`}
        >
          <span>Saved</span>
          {savedCount > 0 && <span className="ext-tab-count">{savedCount}</span>}
        </button>
      </div>
    </div>
  );
}
