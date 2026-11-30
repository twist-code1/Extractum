export interface UserProfile {
  id: number;
  email: string;
  googleId: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface AuthResponse {
  accessToken: string;
}

export interface ParagraphContentPayload {
  quote: string;
  tags?: string[];
  notes?: string;
  savedAt?: string;
}

export type ParagraphContent = ParagraphContentPayload | string | Record<string, unknown>;

export interface Paragraph {
  id: number;
  title: string;
  sourceLink: string;
  content: ParagraphContent;
  projectId: number;
}

export interface Project {
  id: number;
  name: string;
  userId: number;
  paragraphs?: Paragraph[];
}

export interface CreateProjectPayload {
  name: string;
}

export interface UpdateProjectPayload {
  name?: string;
}

export interface CreateParagraphPayload {
  title: string;
  sourceLink: string;
  content: ParagraphContent;
  projectId: number;
}

export type UpdateParagraphPayload = Partial<CreateParagraphPayload>;


export interface UpdateProjectPayload {
  name?: string;
}

export interface CreateParagraphPayload {
  title: string;
  sourceLink: string;
  content: ParagraphContent;
  projectId: number;
}

// export type UpdateParagraphPayload = Partial<CreateParagraphPayload>;