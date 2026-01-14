import { Component, OnDestroy } from '@angular/core';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { DeviceService } from '../../../shared/services/device.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';

interface GenVideo {
  id: string;
  title: string;
  thumbnail: string;
  url?: string;
  description?: string;
  views?: number;
}

interface Suggestions {
  titles: string[];
  descriptions: string[];
  scripts: string[];
}

@Component({
  selector: 'app-generate-title-discription-script',
  standalone: true,
  imports: [MobileFooterComponent,DashboardsidebarComponent, DashboardheaderComponent, MobileFooterComponent, CommonModule, FormsModule],
  templateUrl: './generate-title-discription-script.component.html',
  styleUrl: './generate-title-discription-script.component.scss'
})
export class GenerateTitleDiscriptionScriptComponent implements OnDestroy {

  // Search / generate state
  searchQuery: string = '';
  activeTab: 'all' | 'favorites' = 'all';

  // Dummy videos (10 items)
  videos: GenVideo[] = [
    { id: 'v1', title: 'Kurulus Osman Episode 123 Trailer 2', thumbnail: 'assets/video1.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_1', description: 'Exciting trailer for Kurulus Osman', views: 12400 },
    { id: 'v2', title: "Kurulus Osman Episode 27 (Urdu Subtitles)", thumbnail: 'assets/video2.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_2', description: 'Episode 27 highlights', views: 13600 },
    { id: 'v3', title: 'Top YouTube Growth Tips 2024', thumbnail: 'assets/video3.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_3', description: 'Practical growth tips', views: 5240 },
    { id: 'v4', title: 'How to Go Viral with Shorts', thumbnail: 'assets/video4.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_4', description: 'Shorts strategy', views: 12560 },
    { id: 'v5', title: 'Best Thumbnail Hacks', thumbnail: 'assets/video5.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_5', description: 'Thumbnail design tips', views: 3450 },
    { id: 'v6', title: 'Title Writing Secrets', thumbnail: 'assets/video6.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_6', description: 'Create irresistible titles', views: 8920 },
    { id: 'v7', title: 'SEO for YouTube: A Complete Guide', thumbnail: 'assets/video7.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_7', description: 'SEO techniques', views: 15600 },
    { id: 'v8', title: 'Scriptwriting 101 for Creators', thumbnail: 'assets/video8.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_8', description: 'Script structures', views: 4520 },
    { id: 'v9', title: 'Case Study: Monetization Hacks', thumbnail: 'assets/video9.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_9', description: 'Monetize effectively', views: 6780 },
    { id: 'v10', title: 'Editing Fast: Workflow Tips', thumbnail: 'assets/video10.jpg', url: 'https://www.youtube.com/watch?v=VIDEO_ID_10', description: 'Faster editing workflow', views: 2340 }
  ];

  // Favorites set
  favorites = new Set<string>();

  // Selected video for details
  selectedVideo: GenVideo | null = null;

  isMobile = false;
  private deviceSub: any;

  // Generated suggestions (for query or selected video)
  suggestions: Suggestions | null = null;

  // Small notification text for copy/use
  toastMessage: string = '';
  showToast = false;

  // Filtered list based on active tab
  get filteredVideos(): GenVideo[] {
    const list = this.activeTab === 'favorites' ? this.videos.filter(v => this.favorites.has(v.id)) : this.videos;
    return list;
  }

  // Toggle favorite
  toggleFavorite(id: string) {
    if (this.favorites.has(id)) this.favorites.delete(id);
    else this.favorites.add(id);
  }

  // Open video details
  openDetails(v: GenVideo) {
    this.selectedVideo = v;
    this.suggestions = null; // clear previous suggestions
  }

  // Generate suggestions for the search query or selected video (dummy)
  generateSuggestions(forVideo?: GenVideo) {
    const prompt = forVideo ? forVideo.title : this.searchQuery || 'New video idea';
    // Create dummy suggestions (replace later with API result)
    this.suggestions = {
      titles: [
        `${prompt} — Ultimate Guide`,
        `How ${prompt} Changed Everything`,
        `${prompt}: What You Need To Know`
      ],
      descriptions: [
        `In this video, we explore ${prompt} in depth and provide actionable tips to help you succeed.`,
        `${prompt} explained with examples and strategies to apply immediately.`
      ],
      scripts: [
        `Intro:\nToday we're talking about ${prompt}...\nMain Points:\n1) ... 2) ... 3) ...\nCTA: Subscribe for more.`
      ]
    };
    this.toast(`${forVideo ? 'Generated suggestions for video' : 'Generated suggestions for query'}`);
  }

  // Use suggestion: apply to selected video
  useSuggestion(type: 'title' | 'description' | 'script', text: string) {
    if (!this.selectedVideo) return;
    if (type === 'title') this.selectedVideo.title = text;
    if (type === 'description') this.selectedVideo.description = text;
    // scripts can be saved somewhere or shown - we store as description for demo
    if (type === 'script') this.selectedVideo.description = (this.selectedVideo.description || '') + '\n\nScript:\n' + text;
    this.toast(`${type} applied to video`);
  }

  // Copy text to clipboard (with fallback)
  copyText(text: string) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => this.toast('Copied to clipboard'))
        .catch(() => this.fallbackCopy(text));
    } else {
      this.fallbackCopy(text);
    }
  }

  fallbackCopy(text: string) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); this.toast('Copied to clipboard'); } catch (e) { console.error(e); }
    document.body.removeChild(ta);
  }

  // Toast helper
  toast(message: string) {
    this.toastMessage = message;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 2200);
  }

  // Simple search (client-side)
  applySearch() {
    // For demo, just generate suggestions for the query
    this.generateSuggestions();
  }

  constructor(private deviceService: DeviceService) {
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  ngOnDestroy(): void {
    if (this.deviceSub && typeof this.deviceSub.unsubscribe === 'function') this.deviceSub.unsubscribe();
  }

}
