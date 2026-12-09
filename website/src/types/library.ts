export interface ApiParam {
  name: string;
  type: string;
  description: string;
}

export interface ApiMethod {
  name: string;
  signature: string;
  summary: string;
  params?: ApiParam[];
  returns?: string;
  example?: string;
}

export interface ApiSection {
  title: string;
  description: string;
  methods: ApiMethod[];
}

export interface ComparisonRow {
  name: string;
  url?: string;
  highlight: string;
  threadModel: string;
  features: string;
  bestFor: string;
}

export interface LibraryDoc {
  id: string;
  name: string;
  tagline: string;
  description: string;
  version: string;
  status: 'Stable' | 'Beta' | 'Planned';
  category: string;
  sourcePath: string;
  features: {
    title: string;
    description: string;
  }[];
  installSteps: {
    label: string;
    language: 'bash' | 'luau' | 'json';
    code: string;
  }[];
  quickStart: {
    description: string;
    code: string;
  };
  apiSections: ApiSection[];
  comparison?: {
    intro: string;
    rows: ComparisonRow[];
  };
}
