import type { PopupExtract } from '../types';

interface SavedTabProps {
  projectName: string;
  extracts: PopupExtract[];
  searchQuery: string;
  copiedId: string | null;
  onChangeSearch: (query: string) => void;
  onCopy: (item: PopupExtract) => void;
  onDelete: (id: string) => void;
}

export function SavedTab({
  projectName,
  extracts,
  searchQuery,
  copiedId,
  onChangeSearch,
  onCopy,
  onDelete,
}: SavedTabProps) {
  return (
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
          onChange={(event) => onChangeSearch(event.target.value)}
          placeholder={`Search in ${projectName}...`}
          aria-label="Search saved extracts"
          className="ext-input ext-search-input"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onChangeSearch('')}
            aria-label="Clear search"
            className="ext-search-clear"
          >
            ×
          </button>
        )}
      </div>

      {extracts.length > 0 ? (
        extracts.map((item) => (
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
                  onClick={() => onCopy(item)}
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
                  onClick={() => onDelete(item.id)}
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
              : `No extracts in ${projectName} yet`}
          </p>
          <p className="ext-empty-sub">
            Switch to Capture to save a highlighted paragraph.
          </p>
        </div>
      )}
    </div>
  );
}
