export interface Excerpt {
  id: string;
  quote: string;
  sourceTitle: string;
  sourceUrl: string;
  domain: string;
  matchScore: number;
  capturedAt: string;
  tags: readonly string[];
}

export interface WorkspaceProject {
  id: string;
  name: string;
  slug: string;
  excerptCount: number;
  excerpts: readonly Excerpt[];
}

export const PREVIEW_PROJECTS: readonly WorkspaceProject[] = [
  {
    id: 'webgpu-local-ai',
    name: 'WebGPU & Local AI',
    slug: 'webgpu-local-ai',
    excerptCount: 3,
    excerpts: [
      {
        id: 'wg-1',
        quote:
          'Compute shaders in WebGPU allow quantized embedding models to execute matrix multiplications directly in VRAM, cutting single-query vectorization latency below 14ms without leaving the browser sandbox.',
        sourceTitle: 'WebGPU Compute Pipelines for Client-Side Inference',
        sourceUrl: 'https://webgpu.org/specs/compute-pipelines',
        domain: 'webgpu.org',
        matchScore: 98,
        capturedAt: '2m ago',
        tags: ['webgpu', 'embeddings', 'compute'],
      },
      {
        id: 'wg-2',
        quote:
          'By keeping 384-dimensional float16 vectors in IndexedDB backed by an in-memory HNSW graph, semantic cosine similarity over 10,000 saved excerpts completes in under 6ms on consumer laptops.',
        sourceTitle: 'Local-First Vector Indexing in WASM',
        sourceUrl: 'https://arxiv.org/abs/2402.09142',
        domain: 'arxiv.org',
        matchScore: 94,
        capturedAt: '18m ago',
        tags: ['wasm', 'hnsw', 'indexeddb'],
      },
      {
        id: 'wg-3',
        quote:
          'Zero-copy ArrayBuffer transfers between the service worker and offscreen canvas context prevent main-thread jank during background chunking and embedding generation.',
        sourceTitle: 'Browser Extension Worker Concurrency Notes',
        sourceUrl: 'https://developer.chrome.com/docs/extensions',
        domain: 'developer.chrome.com',
        matchScore: 89,
        capturedAt: '1h ago',
        tags: ['workers', 'extension', 'performance'],
      },
    ],
  },
  {
    id: 'backend-architecture',
    name: 'Backend Architecture',
    slug: 'backend-architecture',
    excerptCount: 3,
    excerpts: [
      {
        id: 'ba-1',
        quote:
          'Write-Ahead Logging (WAL) in SQLite enables concurrent readers alongside a single writer, making it ideal for local-first sync engines that flush small delta batches asynchronously.',
        sourceTitle: 'SQLite WAL Mode Internals',
        sourceUrl: 'https://sqlite.org/wal.html',
        domain: 'sqlite.org',
        matchScore: 97,
        capturedAt: '12m ago',
        tags: ['sqlite', 'wal', 'sync'],
      },
      {
        id: 'ba-2',
        quote:
          'Idempotent mutation logs keyed by client-generated ULIDs eliminate duplicate excerpt ingestion when browser extensions reconnect after offline research sessions.',
        sourceTitle: 'Designing Resilient Sync Protocols',
        sourceUrl: 'https://martinfowler.com/articles/patterns-of-distributed-systems',
        domain: 'martinfowler.com',
        matchScore: 92,
        capturedAt: '45m ago',
        tags: ['ulid', 'idempotency', 'distributed'],
      },
      {
        id: 'ba-3',
        quote:
          'Separating immutable content-addressed excerpt blobs from mutable project membership edges keeps storage deduplicated across cross-referenced research collections.',
        sourceTitle: 'Content-Addressable Knowledge Graphs',
        sourceUrl: 'https://ipld.io/docs/concepts',
        domain: 'ipld.io',
        matchScore: 88,
        capturedAt: '3h ago',
        tags: ['storage', 'deduplication', 'graph'],
      },
    ],
  },
  {
    id: 'philosophy-logic',
    name: 'Philosophy & Logic',
    slug: 'philosophy-logic',
    excerptCount: 3,
    excerpts: [
      {
        id: 'pl-1',
        quote:
          'A quotation stripped of its surrounding URL, timestamp, and document hierarchy loses epistemic provenance; tools for thought must preserve the trail back to primary sources.',
        sourceTitle: 'As We May Think: Annotated Notes',
        sourceUrl: 'https://theatlantic.com/magazine/archive/1945/07/as-we-may-think',
        domain: 'theatlantic.com',
        matchScore: 99,
        capturedAt: '5m ago',
        tags: ['provenance', 'memex', 'epistemology'],
      },
      {
        id: 'pl-2',
        quote:
          'Semantic retrieval should augment human associative memory rather than replace it, surfacing exact passages you read months ago when a new problem shares structural similarity.',
        sourceTitle: 'Augmenting Human Intellect: A Conceptual Framework',
        sourceUrl: 'https://dougengelbart.org/content/view/138',
        domain: 'dougengelbart.org',
        matchScore: 95,
        capturedAt: '2h ago',
        tags: ['memory', 'augmentation', 'retrieval'],
      },
      {
        id: 'pl-3',
        quote:
          'Strict project isolation prevents conceptual bleed between unrelated inquiries while still allowing deliberate cross-domain synthesis on demand.',
        sourceTitle: 'Bounded Contexts in Personal Research',
        sourceUrl: 'https://w3.org/DesignIssues/Notation3',
        domain: 'w3.org',
        matchScore: 90,
        capturedAt: '5h ago',
        tags: ['isolation', 'synthesis', 'research'],
      },
    ],
  },
];
