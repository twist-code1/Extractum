import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { apiClient } from '../api/client';
import {
  extractDomain,
  type PopupExtract,
  type PopupProject,
  type PopupTab,
} from '../types';

interface ApiProject {
  id: number;
  name: string;
}

interface ApiParagraph {
  id: number;
  projectId: number;
  title: string;
  sourceLink: string;
  content: unknown;
}

function mapParagraph(paragraph: ApiParagraph): PopupExtract {
  const content = paragraph.content;
  const quote =
    typeof content === 'string'
      ? content
      : content && typeof content === 'object' && 'quote' in content && typeof content.quote === 'string'
        ? content.quote
        : '';

  return {
    id: paragraph.id,
    projectId: paragraph.projectId,
    quote,
    sourceUrl: paragraph.sourceLink,
    domain: extractDomain(paragraph.sourceLink),
  };
}

export function usePopupController() {
  const [activeTab, setActiveTab] = useState<PopupTab>('capture');
  const [projects, setProjects] = useState<PopupProject[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [sourceUrl, setSourceUrl] = useState('https://webgpu.org/specs/compute-pipelines');
  const [quote, setQuote] = useState('');
  const [extracts, setExtracts] = useState<PopupExtract[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [{ data: projectData }, { data: paragraphData }] = await Promise.all([
          apiClient.get<ApiProject[]>('/projects'),
          apiClient.get<ApiParagraph[]>('/paragraphs'),
        ]);
        setProjects(projectData);
        setExtracts(paragraphData.map(mapParagraph));
        setSelectedProjectId((currentId) =>
          projectData.some((project) => project.id === currentId)
            ? currentId
            : projectData[0]?.id ?? null
        );
      } catch {
        setDataError('Could not load your projects and saved excerpts.');
      }
    };

    void loadData();
  }, []);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? projects[0],
    [projects, selectedProjectId]
  );

  const projectExtracts = useMemo(() => {
    const scoped = extracts.filter((item) => item.projectId === selectedProjectId);
    const query = searchQuery.trim().toLowerCase();
    if (!query) return scoped;
    return scoped.filter(
      (item) =>
        item.quote.toLowerCase().includes(query) ||
        item.domain.toLowerCase().includes(query) ||
        item.sourceUrl.toLowerCase().includes(query)
    );
  }, [extracts, selectedProjectId, searchQuery]);

  const handleCreateProject = async (name: string) => {
    try {
      setDataError(null);
      const { data } = await apiClient.post<ApiProject>('/projects', { name });
      setProjects((prev) => [...prev, data]);
      setSelectedProjectId(data.id);
    } catch {
      setDataError('Could not create the project.');
    }
  };

  const handleSaveExtract = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuote = quote.trim();
    if (!trimmedQuote || !selectedProject) return;

    const normalizedUrl = sourceUrl.trim() || 'https://extractum.dev';
    try {
      setDataError(null);
      const { data } = await apiClient.post<ApiParagraph>('/paragraphs', {
        projectId: selectedProject.id,
        title: extractDomain(normalizedUrl),
        sourceLink: normalizedUrl,
        content: { quote: trimmedQuote, savedAt: new Date().toISOString() },
      });
      setExtracts((prev) => [mapParagraph(data), ...prev]);
      setQuote('');
      setSavedNotice(`Saved to ${selectedProject.name}`);
      window.setTimeout(() => setSavedNotice(null), 1800);
    } catch {
      setDataError('Could not save the excerpt.');
    }
  };

  const handleCopy = async (item: PopupExtract) => {
    try {
      await navigator.clipboard.writeText(item.quote);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1400);
    } catch {
      setCopiedId(null);
    }
  };

  const handleSiteParse = async () => {
    setParsing(true);
    setParseError(null);
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) {
        setParseError('Could not find the active tab');
        return;
      }
      const response = await browser.tabs.sendMessage(tab.id, { action: 'PARSE_CURRENT_PAGE' });
      if (response?.ok && response.payload?.text) {
        setQuote(response.payload.text);
        setSourceUrl(response.payload.url);
      } else {
        setParseError('Could not extract text from the page');
      }
    } catch {
      setParseError('Unable to connect to the page');
    } finally {
      setParsing(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setDataError(null);
      await apiClient.delete(`/paragraphs/${id}`);
      setExtracts((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setDataError('Could not delete the excerpt.');
    }
  };

  return {
    activeTab, setActiveTab, projects, selectedProjectId, setSelectedProjectId,
    sourceUrl, setSourceUrl, quote, setQuote, extracts, searchQuery, setSearchQuery,
    savedNotice, copiedId, parsing, parseError, dataError, selectedProject, projectExtracts,
    handleCreateProject, handleSaveExtract, handleCopy, handleSiteParse,
    handleDelete,
  };
}
