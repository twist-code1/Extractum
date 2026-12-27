export type ViewMode = 'grid' | 'list';

export interface WorkspaceUser {
  name: string;
  email: string;
  initials: string;
}

export interface WorkspaceProject {
  id: number;
  name: string;
}

export interface WorkspaceExtract {
  id: number;
  projectId: number;
  quote: string;
  sourceUrl: string;
  domain: string;
  savedAt: string;
}

export type DrawerState =
  | { mode: 'closed' }
  | { mode: 'create' }
  | { mode: 'craft'}
  | { mode: 'inspect'; extractId: number };
