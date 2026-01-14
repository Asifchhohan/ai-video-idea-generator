import { Component, HostListener, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { DashboardcomponentService } from '../dasboardservice/dashboardcomponent.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { UserStateService } from '../../../core/services/user-state.service';
import { Router } from '@angular/router';
import { ProcessingBarComponent } from '../../../shared/components/processing-bar/processing-bar.component';
import { CreditsDisplayComponent } from '../../../shared/components/credits-display/credits-display.component';



@Component({
  selector: 'app-thumbnail-maker',
  standalone: true,
  imports: [MobileFooterComponent, DashboardsidebarComponent, DashboardheaderComponent, MobileFooterComponent, CommonModule, FormsModule, ProcessingBarComponent, CreditsDisplayComponent],
  templateUrl: './thumbnail-maker.component.html',
  styleUrl: './thumbnail-maker.component.scss'
})
export class ThumbnailMakerComponent implements OnInit {
  selectedOptions: string[] = [];
  isMobile = false;
  thumbnailIdea: string = '';
  generatedThumbnails: { safeUrl: SafeResourceUrl; originalUrl: string }[] = [];
  isGenerating = false;

  // New properties for enhanced functionality
  uploadedVideo: File | null = null;
  videoTitle: string = '';
  selectedSubjects: string[] = [];
  selectedReferences: string[] = [];
  showSubjectModal = false;
  showReferenceModal = false;
  newSubject: string = '';
  newReference: string = '';

  private readonly YOUTUBE_THUMBNAIL_PROMPT = `Create a professional YouTube thumbnail for: [IDEA_HERE]. Make it 1280x720 pixels, eye-catching, with high contrast colors, clear typography, and engaging visuals that would make viewers want to click.`;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private dashboardcomponentservice: DashboardcomponentService,
    private sanitizer: DomSanitizer,
    private toastService: ToastService,
    private userStateService: UserStateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkIsMobile();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkIsMobile();
  }

  private checkIsMobile() {
    if (isPlatformBrowser(this.platformId)) {
      this.isMobile = window.innerWidth <= 768;
    }
  }

  toggleOption(option: string) {
    if (this.selectedOptions.includes(option)) {
      this.selectedOptions = this.selectedOptions.filter(opt => opt !== option);
    } else {
      this.selectedOptions.push(option);
    }
  }

  createThumbnail() {
    // Check if user has entered an idea OR uploaded a video OR added subjects/references
    const hasIdea = this.thumbnailIdea.trim() !== '';
    const hasVideo = this.uploadedVideo !== null;
    const hasSubjects = this.selectedSubjects.length > 0;
    const hasReferences = this.selectedReferences.length > 0;

    if (!hasIdea && !hasVideo && !hasSubjects && !hasReferences) {
      this.toastService.showWarning('Please enter a thumbnail idea, upload a video, or add subjects/references');
      return;
    }

    // Check credits
    try {
      this.userStateService.consumeCredits(5); // 5 credits for thumbnail generation
      this.userStateService.incrementUsage('thumbnailAnalysis');
    } catch (error) {
      this.toastService.showError('You have no credits left. Upgrade your plan.');
      this.router.navigate(['/pricing']);
      return;
    }

    this.isGenerating = true;
    this.generatedThumbnails = [];

    // Build enhanced prompt based on all inputs
    let enhancedPrompt = this.thumbnailIdea;

    // Add video analysis if video is uploaded
    if (hasVideo && this.videoTitle) {
      enhancedPrompt += ` Based on video content analysis of "${this.videoTitle}". `;
    }

    // Add subjects if any are selected
    if (hasSubjects) {
      enhancedPrompt += ` Include these subjects: ${this.selectedSubjects.join(', ')}. `;
    }

    // Add references if any are selected
    if (hasReferences) {
      enhancedPrompt += ` Use these references for inspiration: ${this.selectedReferences.join(', ')}. `;
    }

    // Add selected options logic (now optional)
    if (this.selectedOptions.includes('video')) {
      enhancedPrompt += ' Focus on video content analysis and engagement. ';
    }
    if (this.selectedOptions.includes('subject')) {
      enhancedPrompt += ' Include relevant people or objects as main subject. ';
    }
    if (this.selectedOptions.includes('reference')) {
      enhancedPrompt += ' Use inspirational design elements and modern aesthetics. ';
    }

    const finalPrompt = this.YOUTUBE_THUMBNAIL_PROMPT.replace('[IDEA_HERE]', enhancedPrompt);

    this.dashboardcomponentservice.generateThumbnail(finalPrompt).subscribe({
      next: (res: string) => {
        try {
          const urls: string[] = JSON.parse(res);
          urls.forEach(url => {
            const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
            this.generatedThumbnails.push({ safeUrl, originalUrl: url });
          });
          this.isGenerating = false;
          this.toastService.showSuccess('Thumbnail generated successfully!');
        } catch (err) {
          console.error('Invalid thumbnail response:', res);
          this.isGenerating = false;
          this.toastService.showError('Failed to generate thumbnail');
        }
      },
      error: (err: any) => {
        console.error('Error generating thumbnail:', err);
        this.isGenerating = false;
        this.toastService.showError('Failed to generate thumbnail. Please try again.');
      }
    });
  }

  downloadThumbnail(thumbnail: { safeUrl: SafeResourceUrl; originalUrl: string }, index: number): void {
    console.log(`Downloading thumbnail ${index + 1}:`, thumbnail.originalUrl);

    // Use fetch to download the image as blob for more reliable downloads
    fetch(thumbnail.originalUrl, { mode: 'no-cors' })
      .then(response => {
        console.log(`No-CORS fetch response for thumbnail ${index + 1}:`, response.status, response.statusText, response.type);
        // With no-cors, we can't access the response body, so this won't work for blob
        throw new Error('No-CORS mode cannot access response body');
      })
      .catch(error => {
        console.log('No-CORS failed, trying canvas method...');

        // Method 2: Try using canvas to download the image
        return this.downloadViaCanvas(thumbnail.originalUrl, index);
      })
      .catch(canvasError => {
        console.error('Canvas method failed:', canvasError);

        // Method 3: Direct download attempt
        const link = document.createElement('a');
        link.href = thumbnail.originalUrl;
        link.download = `youtube-thumbnail-${index + 1}.png`;

        try {
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          console.log(`Direct download attempted for thumbnail ${index + 1}`);
          this.toastService.showInfo(`Download attempted for thumbnail ${index + 1}`);
        } catch (directError) {
          console.error('Direct download failed:', directError);

          // Method 4: Open in new tab with instructions
          const newTabLink = document.createElement('a');
          newTabLink.href = thumbnail.originalUrl;
          newTabLink.target = '_blank';
          newTabLink.rel = 'noopener noreferrer';

          document.body.appendChild(newTabLink);
          newTabLink.click();
          document.body.removeChild(newTabLink);
          this.toastService.showInfo(`Thumbnail ${index + 1} opened in new tab. Right-click the image and select "Save image as..." to download.`);
        }
      });
  }

  private downloadViaCanvas(imageUrl: string, index: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // Try to avoid CORS issues

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Could not get canvas context');
          }

          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);

          canvas.toBlob((blob) => {
            if (blob) {
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `youtube-thumbnail-${index + 1}.png`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.URL.revokeObjectURL(url);
              console.log(`Canvas download successful for thumbnail ${index + 1}`);
              this.toastService.showSuccess(`Thumbnail ${index + 1} downloaded successfully!`);
              resolve();
            } else {
              throw new Error('Failed to create blob from canvas');
            }
          }, 'image/png');
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('Failed to load image for canvas'));
      };

      img.src = imageUrl;
    });
  }

  getOptionIcon(option: string): string {
    switch (option) {
      case 'video': return '🎥';
      case 'subject': return '👤';
      case 'reference': return '🎨';
      default: return '📝';
    }
  }

  getOptionTitle(option: string): string {
    switch (option) {
      case 'video': return 'Add a Video';
      case 'subject': return 'Add a Subject';
      case 'reference': return 'Add a Reference';
      default: return option;
    }
  }

  getOptionDescription(option: string): string {
    switch (option) {
      case 'video': return 'Analyze your content';
      case 'subject': return 'Include a person or object';
      case 'reference': return 'Inspire the design';
      default: return '';
    }
  }

  // New methods for enhanced functionality
  onVideoUpload(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.uploadedVideo = file;
      this.videoTitle = file.name.replace(/\.[^/.]+$/, ''); // Remove file extension
      this.toastService.showSuccess('Video uploaded successfully!');
    }
  }

  removeVideo(): void {
    this.uploadedVideo = null;
    this.videoTitle = '';
  }

  openSubjectModal(): void {
    this.showSubjectModal = true;
  }

  closeSubjectModal(): void {
    this.showSubjectModal = false;
    this.newSubject = '';
  }

  addSubject(): void {
    if (this.newSubject.trim()) {
      this.selectedSubjects.push(this.newSubject.trim());
      this.newSubject = '';
      this.toastService.showSuccess('Subject added successfully!');
    }
  }

  removeSubject(index: number): void {
    this.selectedSubjects.splice(index, 1);
  }

  openReferenceModal(): void {
    this.showReferenceModal = true;
  }

  closeReferenceModal(): void {
    this.showReferenceModal = false;
    this.newReference = '';
  }

  addReference(): void {
    if (this.newReference.trim()) {
      this.selectedReferences.push(this.newReference.trim());
      this.newReference = '';
      this.toastService.showSuccess('Reference added successfully!');
    }
  }

  removeReference(index: number): void {
    this.selectedReferences.splice(index, 1);
  }

  // Check if we should show regenerate button
  shouldShowRegenerate(): boolean {
    return this.generatedThumbnails.length > 0 && this.thumbnailIdea.trim() !== '';
  }

  // Regenerate thumbnail with same settings
  regenerateThumbnail(): void {
    if (this.generatedThumbnails.length === 0) {
      this.toastService.showWarning('No thumbnails to regenerate');
      return;
    }
    this.createThumbnail();
  }

  // Clear all inputs and reset to create mode
  clearInputs(): void {
    this.thumbnailIdea = '';
    this.generatedThumbnails = [];
  }

  // Get dynamic placeholder based on selections
  getInputPlaceholder(): string {
    const hasVideo = this.selectedOptions.includes('video') && this.uploadedVideo;
    const hasSubjects = this.selectedOptions.includes('subject') && this.selectedSubjects.length > 0;
    const hasReferences = this.selectedOptions.includes('reference') && this.selectedReferences.length > 0;

    if (hasVideo || hasSubjects || hasReferences) {
      return 'Add additional details (optional)';
    }
    return 'Describe your thumbnail idea';
  }
}
