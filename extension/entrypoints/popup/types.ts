export interface PopupProject {
  id: string;
  name: string;
}

export interface PopupExtract {
  id: string;
  projectId: string;
  quote: string;
  sourceUrl: string;
  domain: string;
}

export type PopupTab = 'capture' | 'saved';

export const INITIAL_PROJECTS: PopupProject[] = [
  { id: 'webgpu-ai', name: 'WebGPU & Local AI' },
  { id: 'backend', name: 'Backend Architecture' },
  { id: 'research', name: 'Research Notes' },
];

export function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'current.tab';
  }
}
