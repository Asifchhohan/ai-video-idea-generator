export interface Thumbnail {
    url: string;
    width: number;
    height: number;
  }
  
  export interface Thumbnails {
    default: Thumbnail;
    medium: Thumbnail;
    high: Thumbnail;
  }
  
  export interface VideoSnippet {
    publishedAt: string;
    channelId: string;
    title: string;
    description: string;
    thumbnails: Thumbnails;
    channelTitle: string;
    liveBroadcastContent: string;
    publishTime: string;
  }
  
  export interface Video {
    videoId: string;
    viewCount: string;
    likeCount: string;
    favoriteCount: string;
    commentCount: string;
    videoSnippet: VideoSnippet;
    titleRating: number;
    thumbnailRating: number;
  }
  export interface Idea {
    title: string;
    description: string;
    videoTopicRating: string;
  }
  export interface TrendingResponse {
    videos: Video[];
    ideas: Idea[];
  }
  