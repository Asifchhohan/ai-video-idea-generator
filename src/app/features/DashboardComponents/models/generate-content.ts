// Request model
export interface YouTubeContentRequest {
  title: string;
}

// Response model
export interface YouTubeContentResponse {
  suggestedTitle: string;
  keywords: Keyword[];
  description: string;
  tags: Tag[];
  hooks: string[];
  outline: string[];
  thumbnailIdeas: string[];
}
export interface Keyword {
  name: string;
  rating: number;
}

export interface Tag {
  name: string;
  rating: number;
}
