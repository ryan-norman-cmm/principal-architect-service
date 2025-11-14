export interface ConfluenceConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  spaceKey: string;
  parentPageId?: string;
}

export interface ConfluencePageRequest {
  title: string;
  content: string;
  spaceKey: string;
  parentId?: string;
}

export interface ConfluencePageResponse {
  id: string;
  title: string;
  webUrl: string;
  spaceKey: string;
  version: {
    number: number;
  };
}

export interface ConfluencePageUpdateRequest {
  id: string;
  title: string;
  content: string | object;
  version: number;
  representation?: 'storage' | 'wiki' | 'atlas_doc_format';
}

export interface PublishResult {
  pageId: string;
  pageUrl: string;
  title: string;
  success: boolean;
  error?: string;
}

export interface TemplateContext {
  title: string;
  description?: string;
  functionalRequirements?: Array<{
    id?: string;
    description?: string;
    requirement?: string;
    priority?: string;
    status?: string;
    acceptanceCriteria?: string;
  }>;
  nonFunctionalRequirements?: Array<{
    id?: string;
    category?: string;
    description?: string;
    requirement?: string;
    targetValue?: string;
    value?: string;
    measurementMethod?: string;
  }>;
  technicalSpecs?: {
    architecture?: string;
    technologies?: string[];
    constraints?: string[];
    dependencies?: string[];
  };
  metadata?: Record<string, string | undefined>;
}
