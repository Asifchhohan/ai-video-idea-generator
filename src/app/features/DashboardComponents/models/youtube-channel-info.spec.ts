import { YoutubeChannelInfo, Thumbnail, Thumbnails, LocalizedInfo, ChannelSnippet, ChannelStatistics } from './youtube-channel-info';

describe('YoutubeChannelInfo', () => {
  it('should create an instance with dummy data', () => {
    const thumb = new Thumbnail('http://x', 120, 90);
    const thumbs = new Thumbnails(thumb, thumb, thumb);
    const localized = new LocalizedInfo('Title','Desc');
    const snippet = new ChannelSnippet('t','d','url','2020-01-01', thumbs, localized, 'US');
    const stats = new ChannelStatistics('1000','100',false,'10');
    const obj = new YoutubeChannelInfo('ch1', snippet, stats);
    expect(obj).toBeTruthy();
  });
});
