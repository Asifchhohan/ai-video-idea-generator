import { Component, OnInit, OnDestroy } from '@angular/core';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DeviceService } from '../../../shared/services/device.service';
import { Subscription } from 'rxjs';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { UserStateService } from '../../../core/services/user-state.service';
import { ToastService } from '../../../core/services/toast.service';


interface IdeaItem {
  id: string;
  title: string;
  prediction: 'very-high'|'high'|'medium'|'low';
  saved?: boolean;
  dismissed?: boolean;
  checked?: boolean;
  copied?: boolean;
}

@Component({
  selector: 'app-trending-ideas',
  standalone: true,
  imports: [DashboardsidebarComponent,DashboardheaderComponent, MobileFooterComponent, CommonModule, FormsModule],
  templateUrl: './trending-ideas.component.html',
  styleUrls: ['./trending-ideas.component.scss']
})
export class TrendingIdeasComponent implements OnInit {
  activeTab: 'daily'|'saved'|'dismissed' = 'daily';
  viewList = true;
  selectAllChecked = false;
  showCopyBar = false;
  showInfo = true;
  customKeyword = '';
  customIdeas: IdeaItem[] = []; // Store generated custom ideas
  remainingCredits = 0;

  // mobile detection (SSR-safe)
  isMobile = false;
  deviceSub: Subscription | undefined;
  userSub: Subscription | undefined;
  constructor(private deviceService: DeviceService, private userStateService: UserStateService, private toastService: ToastService) {}

  ngOnInit(): void {
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
    
    // Subscribe to user credits
    this.userSub = this.userStateService.user$.subscribe(user => {
      this.remainingCredits = user?.credits || 0;
    });
  }

  ngOnDestroy(): void {
    if (this.deviceSub) this.deviceSub.unsubscribe();
    if (this.userSub) this.userSub.unsubscribe();
  }

  // demo ideas
  ideas: IdeaItem[] = [
    { id: 'i1', title: 'Recap of Key Events from Kuruluş Osman Season 6 Episode 45.', prediction: 'very-high' },
    { id: 'i2', title: 'What to Expect in Kuruluş Osman Episode 183: Major Spoilers!', prediction: 'high' },
    { id: 'i3', title: "What's Next for Kurulus Osman Fans?", prediction: 'medium' },
    { id: 'i4', title: 'Top 10 Moments from Cricket World Cup', prediction: 'very-high' },
    { id: 'i5', title: 'How to optimize thumbnails for CTR', prediction: 'high' }
  ];

  get dailyIdeas() { return this.ideas.filter(i => !i.saved && !i.dismissed); }
  get savedIdeas() { return this.ideas.filter(i => i.saved); }
  get dismissedIdeas() { return this.ideas.filter(i => i.dismissed); }
  get visibleIdeas() {
    if (this.activeTab === 'daily') return this.dailyIdeas;
    if (this.activeTab === 'saved') return this.savedIdeas;
    return this.dismissedIdeas;
  }

  setTab(tab: 'daily'|'saved'|'dismissed') {
    this.activeTab = tab;
    this.selectAllChecked = false;
    this.ideas.forEach(i => i.checked = false);
    this.updateCopyBar();
  }

  toggleView(list: boolean) { this.viewList = list; }

  toggleCheck(i: IdeaItem) { this.updateSelectAllState(); this.updateCopyBar(); }

  toggleSelectAll() {
    const target = !this.selectAllChecked;
    this.selectAllChecked = target;
    this.visibleIdeas.forEach(i => i.checked = target);
    this.updateCopyBar();
  }

  updateSelectAllState() {
    const vis = this.visibleIdeas;
    this.selectAllChecked = vis.length > 0 && vis.every(i => i.checked);
  }

  saveIdea(i: IdeaItem) {
    i.saved = true;
    i.dismissed = false;
    i.checked = false;
    this.updateCopyBar();
    this.toastService.showSuccess('Idea saved successfully');
  }

  dismissIdea(i: IdeaItem) {
    i.dismissed = true;
    i.saved = false;
    i.checked = false;
    this.updateCopyBar();
    this.toastService.showInfo('Idea dismissed');
  }

  copySingle(i: IdeaItem) {
    const text = i.title;
    this.copyText(text);
    i.copied = true;
    setTimeout(() => i.copied = false, 1400);
    this.toastService.showSuccess('Idea copied to clipboard');
  }

  copySelected() {
    const sel = this.ideas.filter(i => i.checked).map(i => i.title);
    if (!sel.length) return this.toastService.showInfo('No ideas selected');
    this.copyText(sel.join('\n'));
    this.ideas.forEach(i => { if (i.checked) i.checked = false; });
    this.selectAllChecked = false; this.updateCopyBar();
    this.toastService.showSuccess('Copied selected ideas');
  }

  copyVisible() {
    const sel = this.visibleIdeas.map(i => i.title);
    if (!sel.length) return this.toastService.showInfo('No ideas to copy');
    this.copyText(sel.join('\n'));
    this.toastService.showSuccess('Copied visible ideas');
  }

  // UI helpers
  openFeedback() { this.toastService.showInfo('Feedback modal coming soon'); }
  boost() { this.toastService.showSuccess('Boost unlocked (demo)'); }

  generateCustom() {
    const kw = (this.customKeyword || '').trim().toLowerCase();
    if (!kw) return this.toastService.showInfo('Enter a keyword to generate');

    // Check if user has enough credits (let's say 1 credit per generation)
    if (this.remainingCredits < 1) {
      this.toastService.showError('Not enough credits! Upgrade your plan to continue.');
      return;
    }

    // Clear previous custom ideas
    this.customIdeas = [];

    // Generate ideas based on keyword with today's trending context
    const generatedIdeas = this.generateIdeasFromKeyword(kw);

    // Consume credits and increment usage
    try {
      this.userStateService.consumeCredits(1); // 1 credit for custom idea generation
      this.userStateService.incrementUsage('aiIdeasGenerated');
    } catch (error) {
      this.toastService.showError('Failed to consume credits. Please try again.');
      return;
    }

    // Add to custom ideas with unique IDs
    generatedIdeas.forEach((idea, index) => {
      this.customIdeas.push({
        id: 'custom_' + Date.now() + '_' + index,
        title: idea.title,
        prediction: idea.prediction
      });
    });

    this.customKeyword = '';
    this.toastService.showSuccess(`Generated ${generatedIdeas.length} custom ideas`);
  }

  private generateIdeasFromKeyword(keyword: string): {title: string, prediction: 'very-high'|'high'|'medium'|'low'}[] {
    // Hardcoded responses based on keywords - later replace with API
    const keywordIdeas: {[key: string]: {title: string, prediction: 'very-high'|'high'|'medium'|'low'}[]} = {
      'cricket': [
        { title: 'Why Pakistan Cricket Team is Dominating T20 World Cup 2024', prediction: 'very-high' },
        { title: 'Babar Azam\'s Leadership Secrets: How He Turned Pakistan Cricket Around', prediction: 'high' },
        { title: 'Top 5 Cricket Matches That Defined Pakistan\'s Journey', prediction: 'high' },
        { title: 'The Rise of Young Pakistani Cricketers in International Cricket', prediction: 'medium' },
        { title: 'Pakistan Cricket Board Reforms: What\'s Next for the Team?', prediction: 'medium' }
      ],
      'pakistan': [
        { title: 'Pakistan\'s Economic Growth Story: From Crisis to Stability', prediction: 'very-high' },
        { title: 'Why Pakistan is Becoming a Tech Hub in South Asia', prediction: 'high' },
        { title: 'Pakistan Tourism Boom: Hidden Gems You Must Visit', prediction: 'high' },
        { title: 'Pakistan\'s Role in Global Politics: A Comprehensive Analysis', prediction: 'medium' },
        { title: 'The Future of Pakistan-China Relations in 2024', prediction: 'medium' }
      ],
      'technology': [
        { title: 'AI Revolution in Pakistan: How Local Startups are Leading Innovation', prediction: 'very-high' },
        { title: 'The Future of 5G Technology and Its Impact on Pakistan', prediction: 'high' },
        { title: 'Pakistan\'s Growing Cybersecurity Industry: Opportunities and Challenges', prediction: 'high' },
        { title: 'How Pakistani Developers are Contributing to Global Tech', prediction: 'medium' },
        { title: 'Blockchain Technology Adoption in Pakistan\'s Financial Sector', prediction: 'medium' }
      ],
      'food': [
        { title: 'Authentic Pakistani Cuisine: Recipes You Can Make at Home', prediction: 'very-high' },
        { title: 'Street Food Revolution: Pakistan\'s Best Food Markets', prediction: 'high' },
        { title: 'Healthy Pakistani Food: Traditional Recipes with a Modern Twist', prediction: 'high' },
        { title: 'Pakistan\'s Food Export Industry: A Growing Success Story', prediction: 'medium' },
        { title: 'Regional Cuisines of Pakistan: From Karachi to Kashmir', prediction: 'medium' }
      ],
      'education': [
        { title: 'Pakistan\'s Education System: Challenges and Solutions for 2024', prediction: 'very-high' },
        { title: 'Online Learning Revolution in Pakistan During COVID-19', prediction: 'high' },
        { title: 'How Pakistani Students are Excelling in International Universities', prediction: 'high' },
        { title: 'The Rise of EdTech Startups in Pakistan', prediction: 'medium' },
        { title: 'Women\'s Education in Pakistan: Progress and Remaining Barriers', prediction: 'medium' }
      ],
      'health': [
        { title: 'Healthcare Challenges in Pakistan: What Needs to Change', prediction: 'very-high' },
        { title: 'Mental Health Awareness Growing in Pakistani Society', prediction: 'high' },
        { title: 'Pakistan\'s Fight Against Polio: Success Story and Lessons', prediction: 'high' },
        { title: 'Traditional Medicine in Pakistan: Ancient Remedies for Modern Times', prediction: 'medium' },
        { title: 'COVID-19 Impact on Pakistan\'s Healthcare System', prediction: 'medium' }
      ]
    };

    // Check if keyword matches any predefined category
    for (const [key, ideas] of Object.entries(keywordIdeas)) {
      if (keyword.includes(key)) {
        return ideas;
      }
    }

    // Default ideas if no specific keyword match
    return [
      { title: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} Trends in Pakistan 2024: What You Need to Know`, prediction: 'high' },
      { title: `The Future of ${keyword.charAt(0).toUpperCase() + keyword.slice(1)} in Pakistan`, prediction: 'high' },
      { title: `Top 10 ${keyword.charAt(0).toUpperCase() + keyword.slice(1)} Insights for Pakistani Audience`, prediction: 'medium' },
      { title: `How ${keyword.charAt(0).toUpperCase() + keyword.slice(1)} is Changing Pakistani Society`, prediction: 'medium' },
      { title: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} Success Stories from Pakistan`, prediction: 'medium' }
    ];
  }

  copyAllCustom() {
    if (!this.customIdeas.length) return this.toastService.showInfo('No custom ideas to copy');
    const titles = this.customIdeas.map(i => i.title);
    this.copyText(titles.join('\n'));
    this.toastService.showSuccess('Copied all custom ideas');
  }

  clearCustomIdeas() {
    this.customIdeas = [];
    this.toastService.showInfo('Custom ideas cleared');
  }

  copyText(text: string) {
    if (navigator.clipboard && (navigator.clipboard as any).writeText) {
      (navigator.clipboard as any).writeText(text).catch(() => this.fallbackCopy(text));
    } else this.fallbackCopy(text);
  }

  fallbackCopy(text: string) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch(e){} document.body.removeChild(ta); }

  updateCopyBar() { this.showCopyBar = this.ideas.some(i => i.checked); }
}
