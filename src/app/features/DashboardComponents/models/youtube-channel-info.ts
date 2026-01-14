export class YoutubeChannelInfo {
  channelId: string;
  channelSnippet: ChannelSnippet;
  channelStatistics: ChannelStatistics;

  constructor(
    channelId: string,
    channelSnippet: ChannelSnippet,
    channelStatistics: ChannelStatistics
  ) {
    this.channelId = channelId;
    this.channelSnippet = channelSnippet;
    this.channelStatistics = channelStatistics;
  }
}

export class ChannelSnippet {
  title: string;
  description: string;
  customUrl: string;
  publishedAt: string;
  thumbnails: Thumbnails;
  localized: LocalizedInfo;
  country: string;

  constructor(
    title: string,
    description: string,
    customUrl: string,
    publishedAt: string,
    thumbnails: Thumbnails,
    localized: LocalizedInfo,
    country: string
  ) {
    this.title = title;
    this.description = description;
    this.customUrl = customUrl;
    this.publishedAt = publishedAt;
    this.thumbnails = thumbnails;
    this.localized = localized;
    this.country = country;
  }
}

export class Thumbnails {
  default: Thumbnail;
  medium: Thumbnail;
  high: Thumbnail;

  constructor(defaultThumb: Thumbnail, medium: Thumbnail, high: Thumbnail) {
    this.default = defaultThumb;
    this.medium = medium;
    this.high = high;
  }
}

export class Thumbnail {
  url: string;
  width: number;
  height: number;

  constructor(url: string, width: number, height: number) {
    this.url = url;
    this.width = width;
    this.height = height;
  }
}

export class LocalizedInfo {
  title: string;
  description: string;

  constructor(title: string, description: string) {
    this.title = title;
    this.description = description;
  }
}

export class ChannelStatistics {
  viewCount: string;
  subscriberCount: string;
  hiddenSubscriberCount: boolean;
  videoCount: string;

  constructor(
    viewCount: string,
    subscriberCount: string,
    hiddenSubscriberCount: boolean,
    videoCount: string
  ) {
    this.viewCount = viewCount;
    this.subscriberCount = subscriberCount;
    this.hiddenSubscriberCount = hiddenSubscriberCount;
    this.videoCount = videoCount;
  }
}
