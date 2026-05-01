
export interface Node {
  id: string;
  label: string;
  type: 'concept' | 'entity' | 'root';
  val: number;
  // D3 simulation properties
  index?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface Link {
  source: string | Node;
  target: string | Node;
  relationship: string;
  strength: number;
  index?: number;
}

export interface MindMapData {
  nodes: Node[];
  links: Link[];
  summary?: string;
  confidence: number;
  title: string;
  isGraphSuitable: boolean;
  rejectionReason?: string;
}

export interface SavedMap {
  id: string;
  title: string;
  date: string;
  previewSnippet: string;
  data: MindMapData;
}

export type ViewType = 'HOME' | 'RESULTS' | 'DASHBOARD';

export enum ProcessingStep {
  IDLE = 'IDLE',
  CLEANING = 'CLEANING',
  NLP_EXTRACTION = 'NLP_EXTRACTION',
  EMBEDDING = 'EMBEDDING',
  GRAPH_BUILDING = 'GRAPH_BUILDING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
