import { Component, Inject, PLATFORM_ID, OnDestroy, OnInit } from '@angular/core';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DashboardcomponentService } from '../dasboardservice/dashboardcomponent.service';
import { DeviceService } from '../../../shared/services/device.service';
import { Router, RouterLink } from '@angular/router';
import { YouTubeContentResponse, YouTubeContentRequest } from '../models/generate-content';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { UserStateService } from '../../../core/services/user-state.service';
import { ToastService } from '../../../core/services/toast.service';
import { FormsModule } from '@angular/forms';
import { ProcessingBarComponent } from '../../../shared/components/processing-bar/processing-bar.component';
@Component({
  selector: 'app-generate-content',
  standalone: true,
  imports: [DashboardsidebarComponent, DashboardheaderComponent, MobileFooterComponent, CommonModule, FormsModule, ProcessingBarComponent, RouterLink],
  templateUrl: './generate-content.component.html',
  styleUrl: './generate-content.component.scss'
})
export class GenerateContentComponent implements OnInit, OnDestroy {
  sharedResponse: YouTubeContentResponse | null = null;
  thumbnailIdeas: string[] = [];
  //  thumbnailImages: string[] = [];
  thumbnailImages: SafeResourceUrl[] = [];
  loading = false;
  error = '';
  isMobile = false;
  private deviceSub: any;
  request: YouTubeContentRequest = { title: '' };
  private readonly YOUTUBE_THUMBNAIL_PROMPT = `
Create a photorealistic, high-quality YouTube thumbnail for this idea:

"[IDEA_HERE]"

Requirements:
- Exact 1280x720 resolution, 16:9
- Viral YouTube thumbnail style (NOT poster, NOT Instagram)
- One clear main subject (face or object)
- Strong emotion if face is present
- Cinematic lighting, high contrast
- Clean background with depth
- 2–4 bold, large, readable words on thumbnail
- Ultra sharp, no blur, no artifacts, no watermark
- DSLR camera look, sharp focus

--style photorealistic --quality ultra --sharp focus
`;




  constructor(private dashboardcomponentservice: DashboardcomponentService, private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object, private sanitizer: DomSanitizer, private deviceService: DeviceService,
    private userStateService: UserStateService, private toastService: ToastService) {
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }
  ngOnInit() {
    this.generateContent();
  }

  ngOnDestroy() {
    if (this.deviceSub && typeof this.deviceSub.unsubscribe === 'function') this.deviceSub.unsubscribe();
  }


  thumbnails = [
    {
      title: 'Founding Father',
      image: 'assets/thumbs/thumb1.jpg'
    },
    {
      title: 'Founding Father',
      image: 'assets/thumbs/thumb2.jpg'
    },
    {
      title: 'Founding Father',
      image: 'assets/thumbs/thumb3.jpg'
    }
  ];
  tags = [
    { name: 'documentary', count: 65 },
    { name: 'biography', count: 61 },
    { name: 'kurulus osman', count: 61 },
    { name: 'war', count: 59 },
    { name: 'history', count: 59 },
    { name: 'osman', count: 57 },
    { name: 'ottoman empire', count: 56 },
    { name: 'medieval history', count: 51 },
    { name: 'leadership', count: 51 },
    { name: 'conqueror', count: 49 },
    { name: 'historical events', count: 48 },
    { name: 'historical drama', count: 47 },
    { name: 'battle', count: 46 },
    { name: 'osman gazi', count: 45 },
    { name: 'osman ghazi', count: 44 },
    { name: 'turkish history', count: 44 },
    { name: '13th century', count: 44 },
    { name: 'osmanlı', count: 43 },
    { name: 'osman bey', count: 43 },
    { name: 'turkish culture', count: 42 }
  ];

  removeTag(tag: any) {
    this.tags = this.tags.filter(t => t !== tag);
  }

  getTagColor(count: number): string {
    if (count >= 60) return 'tag-green';
    if (count >= 50) return 'tag-yellow';
    return 'tag-gray';
  }
  generateContent() {
    if (isPlatformBrowser(this.platformId)) {
      const storedContent = localStorage.getItem('generatedContent');
      if (storedContent) {
        this.sharedResponse = JSON.parse(storedContent);
        this.thumbnailIdeas = this.sharedResponse?.thumbnailIdeas ?? [];
        this.request.title = this.sharedResponse?.suggestedTitle || ''; // Initialize request title
        this.generateThumbnails(this.thumbnailIdeas)
        // localStorage.removeItem('generatedContent');
      }
    }
  }

  copyToClipboard(text: string, message: string = 'Copied to clipboard!') {
    if (isPlatformBrowser(this.platformId)) {
      navigator.clipboard.writeText(text).then(() => {
        this.toastService.showSuccess(message);
        console.log('Copied to clipboard');
      }).catch(err => {
        this.toastService.showError('Failed to copy to clipboard');
        console.error('Failed to copy: ', err);
      });
    }
  }

  copyTags() {
    if (this.sharedResponse?.tags) {
      const allTags = this.sharedResponse.tags.map(t => t.name).join(', ');
      this.copyToClipboard(allTags, 'All tags copied to clipboard!');
    }
  }

  copyTitle() {
    if (this.sharedResponse?.suggestedTitle) {
      this.copyToClipboard(this.sharedResponse.suggestedTitle, 'Video title copied to clipboard!');
    }
  }

  copyDescription() {
    if (this.sharedResponse?.description) {
      this.copyToClipboard(this.sharedResponse.description, 'Video description copied to clipboard!');
    }
  }

  copyHook() {
    if (this.sharedResponse?.hooks?.[0]) {
      this.copyToClipboard(this.sharedResponse.hooks[0], 'Video hook copied to clipboard!');
    }
  }

  copyScriptOutline() {
    if (this.sharedResponse?.outline && this.sharedResponse.outline.length > 0) {
      const outlineText = this.sharedResponse.outline.map((item, index) => `${index + 1}. ${item}`).join('\n');
      this.copyToClipboard(outlineText, 'Script outline copied to clipboard!');
    }
  }

  generateThumbnails(thumbnailIdeas: string[]) {
    thumbnailIdeas.forEach((idea) => {

      const finalPrompt = this.YOUTUBE_THUMBNAIL_PROMPT.replace(
        '[IDEA_HERE]',
        idea
      );

      this.dashboardcomponentservice.generateThumbnail(finalPrompt).subscribe({
        next: (res: string) => {
          try {
            const urls: string[] = JSON.parse(res);
            urls.forEach(url => {
              const cleanUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
              this.thumbnailImages.push(cleanUrl);
            });
          } catch (err) {
            console.error('Invalid thumbnail response:', res);
          }
        },
        error: err => console.error(err)
      });
    });
  }



  regenerateContent(): void {
    if (!this.request.title || !this.request.title.trim()) {
      this.toastService.showWarning('Please enter a topic or title.');
      return;
    }

    // check credits
    try {
      this.userStateService.consumeCredits(10);
      this.userStateService.incrementUsage('aiIdeasGenerated');
    } catch (error) {
      // no credits
      this.toastService.showError('You have no credits left. Upgrade your plan.');
      this.router.navigate(['/pricing']);
      return;
    }

    this.loading = true;
    this.error = '';
    this.thumbnailImages = []; // Clear previous thumbnails

    this.dashboardcomponentservice.generateContent(this.request).subscribe({
      next: (res) => {
        this.sharedResponse = res;
        this.thumbnailIdeas = res?.thumbnailIdeas ?? [];
        this.generateThumbnails(this.thumbnailIdeas);
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Something went wrong!';
        this.loading = false;
        console.error(err);
      }
    });
  }
}
