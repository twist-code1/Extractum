import { apiFetch } from './apiClient';
import type {
  AuthResponse,
  CreateParagraphPayload,
  CreateProjectPayload,
  Paragraph,
  Project,
  UpdateParagraphPayload,
  UpdateProjectPayload,
  UserProfile,
} from '../types/api';

export const extractumApi = {
  auth: {
    loginWithGoogle: (idToken: string) =>
      apiFetch<AuthResponse>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      }),
    me: () => apiFetch<UserProfile>('/auth/me'),
  },

  projects: {
    getAll: () => apiFetch<Project[]>('/projects'),
    getOne: (id: number) => apiFetch<Project>(`/projects/${id}`),
    create: (dto: CreateProjectPayload) =>
      apiFetch<Project>('/projects', {
        method: 'POST',
        body: JSON.stringify(dto),
      }),
    update: (id: number, dto: UpdateProjectPayload) =>
      apiFetch<Project>(`/projects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(dto),
      }),
    delete: (id: number) =>
      apiFetch<Project>(`/projects/${id}`, {
        method: 'DELETE',
      }),
  },

  paragraphs: {
    getAll: (projectId?: number) =>
      apiFetch<Paragraph[]>(
        projectId !== undefined ? `/paragraphs?projectId=${projectId}` : '/paragraphs'
      ),
    getOne: (id: number) => apiFetch<Paragraph>(`/paragraphs/${id}`),
    create: (dto: CreateParagraphPayload) =>
      apiFetch<Paragraph>('/paragraphs', {
        method: 'POST',
        body: JSON.stringify(dto),
      }),
    update: (id: number, dto: UpdateParagraphPayload) =>
      apiFetch<Paragraph>(`/paragraphs/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(dto),
      }),
    delete: (id: number) =>
      apiFetch<Paragraph>(`/paragraphs/${id}`, {
        method: 'DELETE',
      }),
  },
};
