
export type View = 'dashboard' | 'clippings' | 'clients' | 'discover' | 'reports';

export enum Sentiment {
  Positive = 'Positivo',
  Negative = 'Negativo',
  Neutral = 'Neutro',
}

export interface Client {
  id: string;
  name: string;
  keywords: string;
}

export interface Media {
  type: 'image' | 'video' | 'audio' | 'link';
  name: string;
  url: string; 
}

export interface Clipping {
  id: string;
  outletName: string;
  publicationDate: string;
  section: string;
  isFrontPage: boolean;
  category: string;
  sentiment: Sentiment;
  hasCallout: boolean;
  journalistName: string;
  clientId: string;
  pageNumber: string;
  subject: string;
  media: Media[];
}

export interface DiscoveredArticle {
    title: string;
    url: string;
    summary: string;
    outlet: string;
    publicationDate: string;
}

export interface GroundingChunk {
    web: {
        uri: string;
        title: string;
    };
}
