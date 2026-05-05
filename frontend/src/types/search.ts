export interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
  isAIRecommended?: boolean;
  relevanceScore?: number;
}

export interface SearchResultSection {
  id: string;
  title: string;
  results: SearchResult[];
  isAISection?: boolean;
}

export interface SearchResponse {
  query: string;
  sections: SearchResultSection[];
  totalResults: number;
}
