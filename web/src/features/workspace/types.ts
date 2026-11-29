export type ViewMode = 'grid' | 'list';

export interface WorkspaceUser {
  name: string;
  email: string;
  initials: string;
}

export interface WorkspaceProject {
  id: string;
  name: string;
}

export interface WorkspaceExtract {
  id: string;
  projectId: string;
  quote: string;
  sourceTitle: string;
  sourceUrl: string;
  domain: string;
  savedAt: string;
  tags: string[];
  notes: string;
}

export type DrawerState =
  | { mode: 'closed' }
  | { mode: 'create' }
  | { mode: 'inspect'; extractId: string };
