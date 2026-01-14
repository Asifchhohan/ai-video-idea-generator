import { Component, HostListener, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { DashboardcomponentService } from '../dasboardservice/dashboardcomponent.service';
import { ChannelSnippet, ChannelStatistics, LocalizedInfo, Thumbnail, Thumbnails, YoutubeChannelInfo } from '../models/youtube-channel-info';
import { Idea, TrendingResponse } from '../models/get-latest-videos';
import { CommonModule } from '@angular/common';
import { TopChannel } from '../models/top-channel';
import { Router } from '@angular/router';
import { CreditService } from '../../../core/services/credit.service';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { UserStateService } from '../../../core/services/user-state.service';
import { ToastService } from '../../../core/services/toast.service';
import { YouTubeContentRequest, YouTubeContentResponse } from '../models/generate-content';
import { FormsModule } from '@angular/forms';
import { DeviceService } from '../../../shared/services/device.service';
import { Subscription } from 'rxjs';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { ProcessingBarComponent } from '../../../shared/components/processing-bar/processing-bar.component';

// Competitor interface
interface Competitor {
  id: string;
  name: string;
  subscribers: number;
  views7d: number;
  views30d: number;
  views90d: number;
  viewsLifetime: number;
  growth7d: number;
  growth30d: number;
  channelUrl: string;
  avatar: string;
}

// Keyword model for Top Keyword Opportunities
interface KeywordItem {
  id: string;
  keyword: string;
  searchVolume: number | string;
  competition: string;
  overall: number;
  checked?: boolean;
}


@Component({
  selector: 'app-trendingtoday',
  standalone: true,
  imports: [DashboardsidebarComponent,MobileFooterComponent, DashboardheaderComponent, CommonModule, FormsModule, ProcessingBarComponent],
  templateUrl: './trendingtoday.component.html',
  styleUrls: ['./trendingtoday.component.scss']
})
export class TrendingtodayComponent implements OnInit, OnDestroy {

  totalSubscriber: string = "";
  channel: YoutubeChannelInfo | null = null;  // Initially null until API fetches data
  topChannels: TopChannel[] = [];
  LatestVideos: TrendingResponse | null = null;
  private isVideosFetched = false; // add this line back
  trendingTitlesIdeas: Idea[] = [];
  response: YouTubeContentResponse | null = null;
  loading = false;
  error = '';
  request: YouTubeContentRequest = { title: '' };
  isMobile: boolean = false;
  private deviceSub?: Subscription;

  // Top Keyword Opportunities data + UI state
  keywords: KeywordItem[] = [
    { id: 'k1', keyword: 'kuruluş osman son bölüm', searchVolume: '141,447.2', competition: 'Very high', overall: 52, checked: false },
    { id: 'k2', keyword: 'ottoman', searchVolume: '31,544.3', competition: 'High', overall: 52, checked: false },
    { id: 'k3', keyword: 'kurulus osman atv', searchVolume: '3,882.4', competition: 'Very high', overall: 38, checked: false }
  ];

  manageModalOpen = false;
  newKeywordText: string = '';
  selectAll: boolean = false;
  showCopySuccess: boolean = false;
  copySuccessMessage: string = '';
  // Single-selection state for ideas
  checkedIdeaIndex: number | null = null;
  showIdeaToast: boolean = false;
  ideaToastMessage: string = '';
  showSuccessMessage: boolean = false;

  // Daily Tasks Management
  expandedTaskId: string | null = null;
  userGoal: string = '';
  savedGoals: string[] = [];
  goalSuggestions: string[] = [];
  publishingStrategy: string = '';
  savedPublishingStrategies: string[] = [];
  selectedResearchTab: string = 'trends';
  
  tasksCompleted: { [key: string]: boolean } = {
    goal: false,
    publishing: false,
    research: false
  };

  // Growth Plan Management
  expandedPlanId: string | null = null;
  plansCompleted: { [key: string]: boolean } = {
    success: false,
    winning: false
  };
  progressPercentage: { [key: string]: number } = {
    success: 0,
    winning: 0
  };
  currentLearningSession: string | null = null;
  learningStartTime: number | null = null;
  unlockWinningPlan: boolean = false;

  // Interactive Learning Content
  learningStarted: { [key: string]: boolean } = {
    success: false,
    winning: false
  };
  showQuiz: boolean = false;
  youtubeGoal: string = '';
  quizAnswers: { [key: string]: string } = {
    q1: '',
    q2: '',
    winning_q1: '',
    winning_q2: ''
  };
  channelAudit: string = '';
  auditResults: string = '';
  strategyGoal: string = '';
  strategyNiche: string = '';
  strategyResults: string = '';

  // Competitors Management
  competitors: Competitor[] = [
    {
      id: '1',
      name: 'Tech Bros',
      subscribers: 124000,
      views7d: 156000,
      views30d: 589000,
      views90d: 1245000,
      viewsLifetime: 15600000,
      growth7d: 2.4,
      growth30d: 5.8,
      channelUrl: 'https://youtube.com/@techbros',
      avatar: 'TB'
    },
    {
      id: '2',
      name: 'Video Central',
      subscribers: 89000,
      views7d: 98000,
      views30d: 421000,
      views90d: 892000,
      viewsLifetime: 8900000,
      growth7d: -0.8,
      growth30d: 3.2,
      channelUrl: 'https://youtube.com/@videocentral',
      avatar: 'VC'
    },
    {
      id: '3',
      name: 'Digital Minds',
      subscribers: 245000,
      views7d: 385000,
      views30d: 1200000,
      views90d: 2540000,
      viewsLifetime: 45600000,
      growth7d: 4.1,
      growth30d: 7.9,
      channelUrl: 'https://youtube.com/@digitalminds',
      avatar: 'DM'
    },
    {
      id: '4',
      name: 'Creator Hub',
      subscribers: 156000,
      views7d: 212000,
      views30d: 756000,
      views90d: 1602000,
      viewsLifetime: 22100000,
      growth7d: 1.5,
      growth30d: 4.2,
      channelUrl: 'https://youtube.com/@creatorhub',
      avatar: 'CH'
    },
    {
      id: '5',
      name: 'Studio Pro',
      subscribers: 198000,
      views7d: 289000,
      views30d: 945000,
      views90d: 2001000,
      viewsLifetime: 32400000,
      growth7d: 3.7,
      growth30d: 6.5,
      channelUrl: 'https://youtube.com/@studiopro',
      avatar: 'SP'
    }
  ];

  competitorsPeriod: 'views7d' | 'views30d' | 'views90d' | 'viewsLifetime' = 'views7d';
  selectedCompetitor: Competitor | null = null;
  compareWith: Competitor | null = null;
  showCompareModal = false;
  showViewModal = false;

  // Channel Stats dummy data and UI state
  statsPeriod: '7d' | '30d' | '90d' | 'lifetime' = '7d';
  channelStatsData = {
    '7d': {
      views: 156000,
      subscribers: 120,
      watchTimeHours: 320,
      retention: 22.2
    },
    '30d': {
      views: 589000,
      subscribers: 890,
      watchTimeHours: 1200,
      retention: 21.8
    },
    '90d': {
      views: 1245000,
      subscribers: 2400,
      watchTimeHours: 3800,
      retention: 23.1
    },
    'lifetime': {
      views: 15600000,
      subscribers: 45200,
      watchTimeHours: 98000,
      retention: 24.5
    }
  };

  // Helpers to read the current stat values
  getStatViews(): number {
    return this.channelStatsData[this.statsPeriod].views;
  }

  getStatSubscribers(): number {
    return this.channelStatsData[this.statsPeriod].subscribers;
  }

  getStatWatchTime(): number {
    return this.channelStatsData[this.statsPeriod].watchTimeHours;
  }

  getStatRetention(): number {
    return this.channelStatsData[this.statsPeriod].retention;
  }

  onStatsPeriodChange(period: '7d' | '30d' | '90d' | 'lifetime') {
    this.statsPeriod = period;
  }

  constructor(private dashboardcomponentservice: DashboardcomponentService, private router: Router, private creditService: CreditService, private subscriptionService: SubscriptionService, private deviceService: DeviceService, private userStateService: UserStateService, private toastService: ToastService, @Inject(PLATFORM_ID) private platformId: Object) {
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  ngOnDestroy(): void {
    this.deviceSub?.unsubscribe();
  }
  ngOnInit() {
    this.getChannelInfo();
    this.fetchTrendingVideosByChannelId();
    this.loadSavedGoal();
    this.loadSavedPublishingStrategy();
    this.loadPlanProgress();
    this.loadGoalSuggestions();
  }

  getChannelInfo() {
    const requestData = { ChannelName: 'Asif Chhohan' }; // Ensure required parameter is included
    this.dashboardcomponentservice.getChannelInfo(requestData).subscribe(
      (response) => {
        // console.log('API Response:', response);
        this.populateChannelInfo(response);
      },
      (error) => {
        console.error('Error fetching channel info:', error);
      }
    );
  }

  populateChannelInfo(data: any) {
    this.channel = new YoutubeChannelInfo(
      data.channelId,
      new ChannelSnippet(
        data.channelSnippet.title,
        data.channelSnippet.description,
        data.channelSnippet.customUrl,
        data.channelSnippet.publishedAt,
        new Thumbnails(
          new Thumbnail(data.channelSnippet.thumbnails.default.url, data.channelSnippet.thumbnails.default.width, data.channelSnippet.thumbnails.default.height),
          new Thumbnail(data.channelSnippet.thumbnails.medium.url, data.channelSnippet.thumbnails.medium.width, data.channelSnippet.thumbnails.medium.height),
          new Thumbnail(data.channelSnippet.thumbnails.high.url, data.channelSnippet.thumbnails.high.width, data.channelSnippet.thumbnails.high.height)
        ),
        new LocalizedInfo(
          data.channelSnippet.localized.title,
          data.channelSnippet.localized.description
        ),
        data.channelSnippet.country
      ),
      new ChannelStatistics(
        data.channelStatistics.viewCount,
        this.totalSubscriber = data.channelStatistics.subscriberCount,
        data.channelStatistics.hiddenSubscriberCount,
        data.channelStatistics.videoCount
      )
    );
  }

  fetchTrendingVideosByChannelId(): void {
    if (this.isVideosFetched) return;
    this.isVideosFetched = true;
    console.log('API Called at', new Date().toLocaleTimeString());

    const channelId = 'UCCaQT7SZCuhR75tPTwvfAOw';
    const usePaid = true;
    const requestData = { channelId, usePaid };

    this.dashboardcomponentservice.getLatestVideos(requestData).subscribe({
      next: (response: TrendingResponse) => {
        this.LatestVideos = response;
        this.trendingTitlesIdeas = this.LatestVideos?.ideas
        console.log('Fetched trending videos:', this.trendingTitlesIdeas);

      },
      error: (error) => {
        console.error('Error fetching trending videos:', error);
      }
    });
  }




  navigateToGenerateContent(): void {
    if (!this.request.title || !this.request.title.trim()) {
      // this.toastService.showWarning('Please enter a topic or title.');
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
    this.response = null;

    this.dashboardcomponentservice.generateContent(this.request).subscribe({
      next: (res) => {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('generatedContent', JSON.stringify(res));
        }
        this.dashboardcomponentservice.setContent(res); // Send to other components
        this.response = res;
        this.loading = false;
        this.router.navigate(['/generateContent']);
      },
      error: (err) => {
        this.error = 'Something went wrong!';
        this.loading = false;
        console.error(err);
      }
    });
  }
  navigateToOptimizepage(): void {
    this.router.navigate(['/video-optimize']);
  }
  navigateToTrendingToady(): void {
    this.router.navigate(['/trending-ideas']);
  }
  navigateToGenerateIdeas(): void {
    this.router.navigate(['/outliers']);
  }
  navigateToGenerateContentpage(): void {
    this.router.navigate(['/generateContent']);
  }
  navigateToPricing(): void {
    this.router.navigate(['/pricing']);
  }

  // Toggle Manage modal
  toggleManageModal(): void {
    this.manageModalOpen = !this.manageModalOpen;
    this.newKeywordText = '';
  }

  // Add a new keyword (hardcoded add to list)
  addKeyword(): void {
    const text = this.newKeywordText && this.newKeywordText.trim();
    if (!text) return;
    this.keywords.unshift({ id: 'k' + Date.now(), keyword: text, searchVolume: '—', competition: 'Unknown', overall: 0, checked: false });
    this.newKeywordText = '';
  }

  // Remove keyword by index
  removeKeyword(index: number): void {
    if (index >= 0 && index < this.keywords.length) this.keywords.splice(index, 1);
  }

  // Toggle checkbox state (ngModel already updates checked)
  toggleKeywordCheck(item: KeywordItem, event?: Event): void {
    if (event) event.stopPropagation();
    this.updateSelectAllState();
  }

  // Toggle select-all and update all keyword checkboxes
  toggleSelectAll(event?: Event): void {
    this.selectAll = !this.selectAll;
    this.keywords.forEach(k => k.checked = this.selectAll);
    if (event) event.stopPropagation();
  }

  // Update the selectAll state based on current keywords
  updateSelectAllState(): void {
    this.selectAll = this.keywords.length > 0 && this.keywords.every(k => !!k.checked);
  }

  // Copy selected keywords to clipboard (site-specific formatting: newline-separated)
  copySelectedKeywords(): void {
    const selectedItems = this.keywords.filter(k => k.checked);
    const selected = selectedItems.map(k => k.keyword);
    if (!selected.length) return;
    const text = selected.join('\n');

    const onCopied = () => {
      // show small confirmation toast
      this.showCopySuccess = true;
      this.copySuccessMessage = this.selectAll ? `All ${this.keywords.length} keywords copied` : `${selected.length} keyword(s) copied`;
      setTimeout(() => { this.showCopySuccess = false; }, 2500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onCopied).catch(() => { this.fallbackCopyText(text); onCopied(); });
    } else {
      this.fallbackCopyText(text);
      onCopied();
    }
  }

  // When a user checks an idea, copy that idea title and ensure only one is checked at a time
  onIdeaCheck(idea: Idea, idx: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const checked = input.checked;

    if (!checked) {
      // user unchecked the current selection
      this.checkedIdeaIndex = null;
      return;
    }

    // enforce only one checked at a time
    this.checkedIdeaIndex = idx;

    const text = idea.title || '';

    const onCopied = () => {
      this.ideaToastMessage = 'Copied';
      this.showIdeaToast = true;
      setTimeout(() => { 
        this.showIdeaToast = false; 
        // keep the checkbox selected until user selects another
      }, 2300);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onCopied).catch(() => { this.fallbackCopyText(text); onCopied(); });
    } else {
      this.fallbackCopyText(text);
      onCopied();
    }
  }

  // Helper used by template to determine if any keyword is checked
  anyKeywordChecked(): boolean {
    return Array.isArray(this.keywords) && this.keywords.some(k => !!k.checked);
  }

  // Fallback copy
  private fallbackCopyText(text: string) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { console.error('copy failed', e); }
    document.body.removeChild(ta);
  }

  /**
   * Toggle task expansion
   */
  toggleTask(taskId: string): void {
    const wasExpanded = this.expandedTaskId === taskId;
    this.expandedTaskId = wasExpanded ? null : taskId;
    // If expanding goal task and it's completed, load the last saved goal into textarea for editing
    if (!wasExpanded && taskId === 'goal' && this.tasksCompleted['goal']) {
      this.userGoal = this.savedGoals[this.savedGoals.length - 1] || '';
    }
    // If expanding publishing task and it's completed, load the last saved strategy into textarea for editing
    if (!wasExpanded && taskId === 'publishing' && this.tasksCompleted['publishing']) {
      this.publishingStrategy = this.savedPublishingStrategies[this.savedPublishingStrategies.length - 1] || '';
    }
  }

  /**
   * Save personal growth goal
   */
  saveGoal(): void {
    if (this.userGoal.trim()) {
      this.savedGoals.push(this.userGoal.trim());
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('userGoals', JSON.stringify(this.savedGoals));
      }
      this.tasksCompleted['goal'] = true;
      // Generate AI suggestions based on the goal
      this.generateGoalSuggestions(this.userGoal.trim());
      this.userGoal = '';
      this.showSuccessMessage = true;
      this.expandedTaskId = null;
      setTimeout(() => {
        this.showSuccessMessage = false;
      }, 2000);
    }
  }

  /**
   * Load saved goal from localStorage
   */
  loadSavedGoal(): void {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('userGoals');
      if (saved) {
        this.savedGoals = JSON.parse(saved);
        this.tasksCompleted['goal'] = this.savedGoals.length > 0;
        // Generate suggestions for the latest goal
        if (this.savedGoals.length > 0) {
          this.generateGoalSuggestions(this.savedGoals[this.savedGoals.length - 1]);
        }
      }
    }
  }

  /**
   * Load saved goal suggestions from localStorage
   */
  loadGoalSuggestions(): void {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('goalSuggestions');
      if (saved) {
        this.goalSuggestions = JSON.parse(saved);
      }
    }
  }

  /**
   * Generate AI-powered suggestions based on the user's goal
   */
  generateGoalSuggestions(goal: string): void {
    const lowerGoal = goal.toLowerCase();
    this.goalSuggestions = [];

    if (lowerGoal.includes('subscriber') || lowerGoal.includes('subscribers')) {
      this.goalSuggestions.push('Create engaging thumbnails to increase click-through rates');
      this.goalSuggestions.push('Post consistently at optimal times for your audience');
      this.goalSuggestions.push('Collaborate with similar-sized creators for cross-promotion');
      this.goalSuggestions.push('Use end screens and cards to encourage subscriptions');
    } else if (lowerGoal.includes('view') || lowerGoal.includes('views')) {
      this.goalSuggestions.push('Optimize video titles with high-search keywords');
      this.goalSuggestions.push('Create compelling video descriptions with timestamps');
      this.goalSuggestions.push('Add custom thumbnails that stand out');
      this.goalSuggestions.push('Promote videos on social media platforms');
    } else if (lowerGoal.includes('monetize') || lowerGoal.includes('money') || lowerGoal.includes('earn')) {
      this.goalSuggestions.push('Apply for YouTube Partner Program once eligible');
      this.goalSuggestions.push('Create merchandise for your brand');
      this.goalSuggestions.push('Use Super Chats and channel memberships');
      this.goalSuggestions.push('Consider affiliate marketing opportunities');
    } else if (lowerGoal.includes('content') || lowerGoal.includes('video')) {
      this.goalSuggestions.push('Research trending topics in your niche');
      this.goalSuggestions.push('Study your audience\'s preferences and feedback');
      this.goalSuggestions.push('Experiment with different video formats');
      this.goalSuggestions.push('Maintain consistent branding across videos');
    } else {
      // Default suggestions
      this.goalSuggestions.push('Focus on creating high-quality, valuable content');
      this.goalSuggestions.push('Engage with your audience in comments');
      this.goalSuggestions.push('Analyze your video analytics regularly');
      this.goalSuggestions.push('Network with other creators in your niche');
    }

    // Save suggestions to localStorage
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('goalSuggestions', JSON.stringify(this.goalSuggestions));
    }
  }

  /**
   * Load saved publishing strategy from localStorage
   */
  loadSavedPublishingStrategy(): void {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('publishingStrategies');
      if (saved) {
        this.savedPublishingStrategies = JSON.parse(saved);
        this.tasksCompleted['publishing'] = this.savedPublishingStrategies.length > 0;
      }
    }
  }

  /**
   * Load publishing strategy for editing
   */
  loadPublishingStrategyForEdit(): void {
    if (this.savedPublishingStrategies.length > 0) {
      this.publishingStrategy = this.savedPublishingStrategies[this.savedPublishingStrategies.length - 1];
    }
  }

  /**
   * Cancel goal input
   */
  cancelGoal(): void {
    this.userGoal = '';
    this.toggleTask('goal');
  }

  /**
   * Delete saved goal
   */
  deleteGoal(): void {
    this.savedGoals = [];
    this.tasksCompleted['goal'] = false;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('userGoals');
    }
    console.log('Goals deleted');
    // Close the task after deleting
    this.expandedTaskId = null;
  }

  /**
   * Cancel publishing strategy input
   */
  cancelPublishingStrategy(): void {
    this.publishingStrategy = '';
    this.toggleTask('publishing');
  }

  /**
   * Delete saved publishing strategy
   */
  deletePublishingStrategy(): void {
    this.savedPublishingStrategies = [];
    this.tasksCompleted['publishing'] = false;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('publishingStrategies');
    }
    console.log('Publishing strategies deleted');
    // Close the task after deleting
    this.expandedTaskId = null;
  }

  savePublishingStrategy(): void {
    if (this.publishingStrategy.trim()) {
      this.savedPublishingStrategies.push(this.publishingStrategy.trim());
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('publishingStrategies', JSON.stringify(this.savedPublishingStrategies));
      }
      this.tasksCompleted['publishing'] = true;
      console.log('Publishing strategy saved:', this.publishingStrategy);
      this.publishingStrategy = ''; // Clear the textarea
      // Close the task after saving
      setTimeout(() => {
        this.expandedTaskId = null;
      }, 500);
    }
  }

  /**
   * Navigate to view daily ideas
   */
  viewDailyIdeas(): void {
    this.tasksCompleted['research'] = true;
    this.router.navigate(['/trending-ideas']);
  }

  /**
   * Select research tab
   */
  selectResearchTab(tab: string): void {
    this.selectedResearchTab = tab;
  }

  /**
   * Get completed tasks count
   */
  getCompletedTasksCount(): number {
    return Object.values(this.tasksCompleted).filter(v => v).length;
  }

  /**
   * Toggle growth plan expansion
   */
  togglePlan(planId: string): void {
    // For Plan 2 (winning), only allow expansion if Plan 1 (success) is completed or unlocked
    if (planId === 'winning' && !this.plansCompleted['success'] && !this.unlockWinningPlan) {
      return; // Don't expand if not unlocked
    }

    // Toggle expansion: if already expanded, collapse; else expand this one
    this.expandedPlanId = this.expandedPlanId === planId ? null : planId;
  }

  /**
   * Mark plan as completed
   */
  completePlan(planId: string): void {
    this.plansCompleted[planId] = true;
    this.progressPercentage[planId] = 100;
    this.currentLearningSession = null;
    this.learningStartTime = null;
    console.log(`Plan ${planId} completed`);
    setTimeout(() => {
      this.expandedPlanId = null;
    }, 500);
    this.savePlanProgress();
  }

  /**
   * Get completed plans count
   */
  getCompletedPlansCount(): number {
    return Object.values(this.plansCompleted).filter(v => v).length;
  }

  /**
   * Start learning session for a plan
   */
  startLearning(planId: string): void {
    if (this.plansCompleted[planId]) {
      return; // Don't allow restarting completed plans
    }

    this.currentLearningSession = planId;
    this.learningStartTime = Date.now();
    this.progressPercentage[planId] = 25; // Start with 25% progress
    this.savePlanProgress();
    this.startProgressTracking(planId);
  }

  /**
   * Start progress tracking for learning session
   */
  private startProgressTracking(planId: string): void {
    const duration = planId === 'success' ? 15 * 60 * 1000 : 18 * 60 * 1000; // 15 or 18 minutes in milliseconds
    const interval = 1000; // Update every second
    const totalSteps = duration / interval;
    let currentStep = 0;

    // If starting Plan 1 (success), unlock Plan 2 after 1 minute
    if (planId === 'success') {
      setTimeout(() => {
        if (this.currentLearningSession === 'success' && !this.plansCompleted['success']) {
          // Unlock Plan 2 by setting a flag or directly modifying the condition
          this.unlockWinningPlan = true;
        }
      }, 60 * 1000); // 1 minute = 60 seconds
    }

    const progressInterval = setInterval(() => {
      currentStep++;
      const progress = Math.min(25 + (currentStep / totalSteps) * 75, 99); // Start from 25%, go to 99%
      this.progressPercentage[planId] = Math.round(progress);

      if (currentStep >= totalSteps || this.plansCompleted[planId]) {
        clearInterval(progressInterval);
        if (!this.plansCompleted[planId]) {
          this.progressPercentage[planId] = 100;
          this.completePlan(planId);
        }
      }
    }, interval);
  }

  /**
   * Get progress status text
   */
  getProgressStatus(planId: string): string {
    const progress = this.progressPercentage[planId];
    if (progress === 0) return 'Not started yet';
    if (progress < 50) return 'In progress';
    if (progress < 100) return 'Almost completed';
    return 'Completed';
  }

  /**
   * Save plan progress to localStorage
   */
  private savePlanProgress(): void {
    if (isPlatformBrowser(this.platformId)) {
      const progressData = {
        plansCompleted: this.plansCompleted,
        progressPercentage: this.progressPercentage,
        unlockWinningPlan: this.unlockWinningPlan,
        learningStarted: this.learningStarted,
        youtubeGoal: this.youtubeGoal,
        quizAnswers: this.quizAnswers,
        channelAudit: this.channelAudit,
        auditResults: this.auditResults,
        strategyGoal: this.strategyGoal,
        strategyNiche: this.strategyNiche,
        strategyResults: this.strategyResults,
        timestamp: Date.now()
      };
      localStorage.setItem('growthPlanProgress', JSON.stringify(progressData));
    }
  }

  /**
   * Load plan progress from localStorage
   */
  private loadPlanProgress(): void {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('growthPlanProgress');
      if (saved) {
        try {
          const progressData = JSON.parse(saved);
          this.plansCompleted = { ...this.plansCompleted, ...progressData.plansCompleted };
          this.progressPercentage = { ...this.progressPercentage, ...progressData.progressPercentage };
          this.unlockWinningPlan = progressData.unlockWinningPlan || false;
          this.learningStarted = { ...this.learningStarted, ...progressData.learningStarted };
          this.youtubeGoal = progressData.youtubeGoal || '';
          this.quizAnswers = { ...this.quizAnswers, ...progressData.quizAnswers };
          this.channelAudit = progressData.channelAudit || '';
          this.auditResults = progressData.auditResults || '';
          this.strategyGoal = progressData.strategyGoal || '';
          this.strategyNiche = progressData.strategyNiche || '';
          this.strategyResults = progressData.strategyResults || '';
        } catch (error) {
          console.error('Error loading plan progress:', error);
        }
      }
    }
  }

  /**
   * Interactive Learning Methods
   */
  startInteractiveLearning(planId: string): void {
    // Allow restarting even if completed
    this.learningStarted[planId] = true;
    // Reset completion if restarting
    if (this.plansCompleted[planId]) {
      this.plansCompleted[planId] = false;
      this.progressPercentage[planId] = 0;
    }
    this.savePlanProgress();
  }

  takeQuiz(): void {
    this.showQuiz = true;
  }

  canCompletePlan(planId: string): boolean {
    if (planId === 'success') {
      return this.youtubeGoal.trim() !== '' && !!this.quizAnswers['q1'] && !!this.quizAnswers['q2'];
    } else if (planId === 'winning') {
      return this.channelAudit.trim() !== '' && this.strategyGoal.trim() !== '' && 
             this.strategyNiche.trim() !== '' && !!this.quizAnswers['winning_q1'] && !!this.quizAnswers['winning_q2'];
    }
    return false;
  }

  markPlanCompleted(planId: string): void {
    if (!this.canCompletePlan(planId)) {
      return;
    }

    this.plansCompleted[planId] = true;
    this.progressPercentage[planId] = 100;
    this.learningStarted[planId] = false;
    this.showQuiz = false;
    
    if (planId === 'success') {
      this.unlockWinningPlan = true;
    }
    
    console.log(`Plan ${planId} completed`);
    setTimeout(() => {
      this.expandedPlanId = null;
    }, 500);
    this.savePlanProgress();
  }

  generateAudit(): void {
    // Simulate AI audit generation
    this.auditResults = `Channel Audit Results for "${this.channelAudit}":

📊 PERFORMANCE ANALYSIS:
• Current subscriber count appears healthy for your niche
• Content consistency is key to growth acceleration
• SEO optimization shows room for improvement

🎯 RECOMMENDATIONS:
• Focus on keyword-rich titles and descriptions
• Increase upload frequency to 2-3 videos per week
• Optimize thumbnails for better click-through rates
• Engage more actively with your audience in comments

📈 GROWTH STRATEGY:
• Target 15-20% subscriber growth in next 30 days
• Focus on trending topics in your niche
• Collaborate with similar-sized creators
• Run targeted promotions during peak hours`;
  }

  generateStrategy(): void {
    // Simulate strategy generation
    this.strategyResults = `30-Day Growth Strategy for "${this.strategyNiche}":

🎯 GOAL: ${this.strategyGoal}

WEEK 1-2: FOUNDATION BUILDING
• Day 1-7: Optimize existing videos with better SEO
• Day 8-14: Create content calendar for next month
• Focus: Keyword research and title optimization

WEEK 3-4: CONTENT ACCELERATION  
• Day 15-21: Increase upload frequency
• Day 22-28: Run community engagement campaigns
• Day 29-30: Analyze performance and adjust strategy

📊 EXPECTED RESULTS:
• 20-30% increase in video views
• 10-15% subscriber growth
• Improved audience retention
• Better search rankings for target keywords

⚡ QUICK WINS:
• Update video thumbnails immediately
• Add end screens and cards to all videos
• Create a series around trending topics
• Engage with comments within first hour of upload`;
  }

  /**
   * Change competitors time period
   */
  changeCompetitorsPeriod(period: 'views7d' | 'views30d' | 'views90d' | 'viewsLifetime'): void {
    this.competitorsPeriod = period;
  }

  /**
   * Get display value for competitors based on selected period
   */
  getCompetitorValue(competitor: Competitor): number {
    switch (this.competitorsPeriod) {
      case 'views7d':
        return competitor.views7d;
      case 'views30d':
        return competitor.views30d;
      case 'views90d':
        return competitor.views90d;
      case 'viewsLifetime':
        return competitor.viewsLifetime;
      default:
        return competitor.views7d;
    }
  }

  /**
   * Get display growth percentage for competitors based on selected period
   */
  getCompetitorGrowth(competitor: Competitor): number {
    if (this.competitorsPeriod === 'views7d') {
      return competitor.growth7d;
    }
    return competitor.growth30d;
  }

  /**
   * Open compare modal with selected competitor
   */
  openCompare(competitor: Competitor): void {
    this.selectedCompetitor = competitor;
    this.showCompareModal = true;
  }

  /**
   * Open view modal with selected competitor details
   */
  openView(competitor: Competitor): void {
    this.selectedCompetitor = competitor;
    this.showViewModal = true;
  }

  /**
   * Close compare modal
   */
  closeCompareModal(): void {
    this.showCompareModal = false;
    this.selectedCompetitor = null;
    this.compareWith = null;
  }

  /**
   * Close view modal
   */
  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedCompetitor = null;
  }

  /**
   * Get sorted competitors list by current period
   */
  getSortedCompetitors(): Competitor[] {
    return [...this.competitors].sort((a, b) => {
      return this.getCompetitorValue(b) - this.getCompetitorValue(a);
    });
  }
}
