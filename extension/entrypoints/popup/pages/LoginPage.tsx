import { PopupHeader } from '../components/PopupHeader';

export function LoginPage() {
  const webAppUrl = import.meta.env.VITE_WEB_APP_URL ?? 'http://localhost:5173';

  const openWebApp = () => {
    void browser.tabs.create({ url: webAppUrl });
  };

  return (
    <div className="ext-shell">
      <div className="ext-glow-top" aria-hidden="true" />
      <div className="ext-glow-bottom" aria-hidden="true" />
      <PopupHeader />
      <main className="ext-main ext-login-page">
        <div className="ext-login-content">
          <div className="ext-login-badge">
            <span className="ext-amber-dot" aria-hidden="true" />
            Welcome to Extractum
          </div>
          <h1 className="ext-login-title">Your research, in one place.</h1>
          <p className="ext-login-description">
            Save useful passages as you browse, keep them organized by project, and
            return to the original source whenever you need it.
          </p>
          <ul className="ext-login-features">
            <li><span className="ext-login-feature-number">01</span><span>Capture article text in one click</span></li>
            <li><span className="ext-login-feature-number">02</span><span>Keep every extract with its source link</span></li>
            <li><span className="ext-login-feature-number">03</span><span>Find your projects again on the web</span></li>
          </ul>
          <p className="ext-login-signin-required">
            <span className="ext-amber-dot" aria-hidden="true" />
            Sign in to your Extractum account on the website to use the extension.
          </p>
          <button type="button" className="ext-btn-primary" onClick={openWebApp}>
            Open Extractum on the web
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </main>
      <footer className="ext-footer">
        <span>Local-first • 0ms cloud</span>
        <span>Extractum v0.1</span>
      </footer>
    </div>
  );
}
