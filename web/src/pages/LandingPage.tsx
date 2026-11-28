import { ExtractumLogo } from '../components/ExtractumLogo';
import { WorkspacePreview } from '../components/WorkspacePreview';
import { GoogleLoginButton } from '../features/auth/GoogleLoginButton';

interface LandingPageProps {
  onGoogleAuth?: () => void;
}

export function LandingPage({ onGoogleAuth }: LandingPageProps) {
  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden bg-zinc-950 text-zinc-100 flex flex-col selection:bg-[#FFBF00]/20 selection:text-[#FFBF00]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 left-[12%] h-80 w-[32rem] rounded-full bg-[#FFBF00]/[0.08] blur-3xl" />
        <div className="absolute top-[28%] -right-24 h-72 w-[28rem] rounded-full bg-[#FFBF00]/[0.06] blur-3xl" />
        <div className="absolute -bottom-36 left-[28%] h-80 w-[34rem] rounded-full bg-[#FFBF00]/[0.07] blur-3xl" />
        <div className="absolute bottom-[18%] -left-24 h-64 w-80 rounded-full bg-[#FFBF00]/[0.05] blur-3xl" />
      </div>

      <header className="relative z-10 h-14 shrink-0 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <ExtractumLogo showVersion />

          <nav className="flex items-center shrink-0">
            <a
              href="https://github.com/twist-code1/extractum"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-zinc-400 hover:text-zinc-100 transition-colors p-1.5 sm:p-0"
            >
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                />
              </svg>
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex-1 min-h-0 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col gap-4 sm:gap-5">
        <section className="shrink-0 flex flex-col items-start gap-2.5 sm:gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-2.5 sm:px-3 py-1 font-mono text-[10px] sm:text-[11px] leading-snug text-zinc-300 max-w-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFBF00] shrink-0" aria-hidden="true" />
            <span className="truncate sm:whitespace-normal">
              Browser Extension • Local WebGPU Search • Zero Context Loss
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl lg:text-[2.15rem] font-semibold tracking-tight text-zinc-100 leading-tight">
            Capture web excerpts. Search semantically on-device.
          </h1>

          <p className="max-w-2xl text-xs sm:text-sm text-zinc-400 leading-relaxed sm:line-clamp-2">
            Clip paragraphs from any page into isolated project workspaces with full source
            provenance. Instant WebGPU/WASM vector search with zero cloud LLM roundtrips.
          </p>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2.5 sm:gap-3.5 pt-1">
            <div className="group relative w-full sm:w-auto overflow-hidden rounded-lg">
              <button
                type="button"
                onClick={onGoogleAuth}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-lg bg-zinc-100 text-zinc-950 group-hover:bg-white px-4 py-2.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {!onGoogleAuth && (
                <div className="absolute inset-0 opacity-0 flex items-center justify-center [&>div]:w-full [&_iframe]:!w-full [&_iframe]:!h-full">
                  <GoogleLoginButton />
                </div>
              )}
            </div>

            <span className="font-mono text-[11px] text-zinc-500">
              Local-first storage • No credit card
            </span>
          </div>
        </section>

        <WorkspacePreview className="flex-1 min-h-0" />
      </main>
    </div>
  );
}

export default LandingPage;
