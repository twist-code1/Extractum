interface ExtractumLogoProps {
  showVersion?: boolean;
  className?: string;
}

export function ExtractumLogo({ showVersion = false, className = '' }: ExtractumLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="inline-flex items-center font-mono text-sm sm:text-base font-semibold tracking-tight">
        <span className="text-[#FFBF00]">[</span>
        <span className="text-zinc-100 px-1">E</span>
        <span className="text-[#FFBF00]">]</span>
        <span className="font-sans text-zinc-100 ml-2 tracking-tight font-semibold">
          Extractum
        </span>
      </span>
      {showVersion && (
        <span className="font-mono text-[11px] leading-none text-zinc-400 bg-zinc-900 border border-zinc-800 px-1.5 py-1 rounded">
          v0.1
        </span>
      )}
    </div>
  );
}
