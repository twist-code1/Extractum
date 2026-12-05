export interface PopupProject {
  id: number;
  name: string;
}

export interface PopupExtract {
  id: number;
  projectId: number;
  quote: string;
  sourceUrl: string;
  domain: string;
}

export type PopupTab = 'capture' | 'saved';

export function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'current.tab';
  }
}
