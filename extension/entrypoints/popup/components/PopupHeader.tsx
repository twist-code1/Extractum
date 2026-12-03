export function PopupHeader() {
  return (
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
  );
}
