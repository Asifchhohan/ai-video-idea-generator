import { Component, ViewChild, ElementRef, HostListener, ChangeDetectorRef, OnInit } from '@angular/core';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { UserStateService } from '../../../core/services/user-state.service';
import { ProcessingBarComponent } from '../../../shared/components/processing-bar/processing-bar.component';

interface KeywordItem {
  id: string;
  term: string;
  volume?: number;
  overall?: number; // score
  views?: number;
  changePercent?: string;
  category: 'opportunity'|'search'|'rising'|'overview';
  // extra demo metadata for filters
  language?: string;
  topic?: string;
  timeBucket?: 'today'|'week'|'month';
  checked?: boolean;
  favorite?: boolean;
  copied?: boolean;
}

@Component({
  selector: 'app-trending-keyword-generator',
  standalone: true,
  imports: [DashboardsidebarComponent, DashboardheaderComponent, MobileFooterComponent, CommonModule, FormsModule, ProcessingBarComponent],
  templateUrl: './trending-keyword-generator.component.html',
  styleUrls: ['./trending-keyword-generator.component.scss']
})
export class TrendingKeywordGeneratorComponent {
  // UI state
  activeTab: 'overview'|'opportunity'|'search'|'rising' = 'opportunity';
  searchQuery: string = '';
  selectAllChecked = false;
  // Track select all per category to control header copy button per card
  selectAllByCategory: { [cat: string]: boolean } = { opportunity: false, search: false, rising: false };
  manageModalOpen = false;
  newKeywordText = '';
  showToast = false;
  toastMessage = '';
  timeFilter: 'today'|'week'|'month'|'all' = 'all';
  // Per-category dropdown filters
  volumeFilterByCategory: { [cat: string]: string } = { opportunity: 'all', search: 'all', rising: 'all' };
  overallFilterByCategory: { [cat: string]: string } = { opportunity: 'all', search: 'all', rising: 'all' };
  languageFilterByCategory: { [cat: string]: string } = { opportunity: 'all', search: 'all', rising: 'all' };
  topicFilterByCategory: { [cat: string]: string } = { opportunity: 'all', search: 'all', rising: 'all' };
  // Current category for manage modal
  manageCategory: 'opportunity'|'search'|'rising'|'overview' = 'opportunity';

  // Processing and credits
  isProcessing = false;
  userCredits = 0;
  searchCreditsCost = 5; // Credits consumed per search

  // Dummy keywords - expanded dataset
  keywords: KeywordItem[] = [
    // Overview (shows all categories)
    { id: 'ov1', term: 'youtube thumbnail design', volume: 125000, overall: 85, category: 'overview' },
    { id: 'ov2', term: 'video editing tips', volume: 98000, overall: 78, category: 'overview' },
    { id: 'ov3', term: 'content creation 2024', volume: 156000, overall: 82, category: 'overview' },

    // Top keyword opportunities
    { id: 'k1', term: 'kuruluş osman son bölüm', volume: 141447.2, overall: 52, category: 'opportunity' },
    { id: 'k2', term: 'ottoman theory', volume: 31544.3, overall: 52, category: 'opportunity' },
    { id: 'k3', term: 'turkish drama urdu dub', volume: 2390.4, overall: 46, category: 'opportunity' },
    { id: 'k4', term: 'best youtube shorts ideas', volume: 89000, overall: 75, category: 'opportunity' },
    { id: 'k5', term: 'thumbnail psychology', volume: 45600, overall: 68, category: 'opportunity' },
    { id: 'k6', term: 'viral video formula', volume: 123000, overall: 80, category: 'opportunity' },
    { id: 'k7', term: 'youtube algorithm explained', volume: 234000, overall: 85, category: 'opportunity' },
    { id: 'k8', term: 'content marketing strategy', volume: 78000, overall: 72, category: 'opportunity' },
    { id: 'k9', term: 'social media growth hacks', volume: 156000, overall: 78, category: 'opportunity' },
    { id: 'k10', term: 'monetize youtube channel', volume: 92000, overall: 70, category: 'opportunity' },

    // Top search terms for your channel
    { id: 's1', term: 'kurulus osman episode 123', volume: 100000, views: 1200, category: 'search' },
    { id: 's2', term: 'best thumbnail hacks', volume: 23000, views: 900, category: 'search' },
    { id: 's3', term: 'youtube seo tutorial', volume: 45000, views: 2100, category: 'search' },
    { id: 's4', term: 'video title optimization', volume: 34000, views: 1800, category: 'search' },
    { id: 's5', term: 'youtube description tips', volume: 28000, views: 1500, category: 'search' },
    { id: 's6', term: 'channel art design', volume: 19000, views: 1200, category: 'search' },
    { id: 's7', term: 'youtube analytics explained', volume: 56000, views: 2400, category: 'search' },
    { id: 's8', term: 'subscriber growth strategies', volume: 67000, views: 2800, category: 'search' },
    { id: 's9', term: 'youtube shorts algorithm', volume: 89000, views: 3200, category: 'search' },
    { id: 's10', term: 'content calendar template', volume: 41000, views: 1900, category: 'search' },

    // Rising keywords
    { id: 'r1', term: 'trump zelensky meeting', volume: 7198695, changePercent: '↑ 660,000%', category: 'rising', language: 'English', topic: 'News', timeBucket: 'today' },
    { id: 'r2', term: 'captain america brave new world post credit scene', volume: 2004728.4, changePercent: '↑ 270,000%', category: 'rising', language: 'English', topic: 'Entertainment', timeBucket: 'week' },
    { id: 'r3', term: 'gta 5 enhanced edition', volume: 2670436.8, changePercent: '↑ 240,000%', category: 'rising', language: 'English', topic: 'Gaming', timeBucket: 'month' },
    { id: 'r4', term: 'ai content creation', volume: 345000, changePercent: '↑ 180,000%', category: 'rising', language: 'English', topic: 'How-to', timeBucket: 'week' },
    { id: 'r5', term: 'crypto market crash', volume: 890000, changePercent: '↑ 320,000%', category: 'rising', language: 'English', topic: 'News', timeBucket: 'today' },
    { id: 'r6', term: 'new iphone features', volume: 1230000, changePercent: '↑ 450,000%', category: 'rising', language: 'English', topic: 'Entertainment', timeBucket: 'month' },
    { id: 'r7', term: 'remote work tools', volume: 456000, changePercent: '↑ 120,000%', category: 'rising', language: 'English', topic: 'How-to', timeBucket: 'week' },
    { id: 'r8', term: 'tiktok to youtube migration', volume: 234000, changePercent: '↑ 90,000%', category: 'rising', language: 'English', topic: 'Entertainment', timeBucket: 'month' },
    { id: 'r9', term: 'nft marketplace', volume: 567000, changePercent: '↑ 210,000%', category: 'rising', language: 'English', topic: 'Gaming', timeBucket: 'today' },
    { id: 'r10', term: 'mental health awareness', volume: 678000, changePercent: '↑ 150,000%', category: 'rising', language: 'English', topic: 'News', timeBucket: 'week' }
  ];

  // Derived filtered items for active tab
  get visibleKeywords() {
    const q = this.searchQuery.trim().toLowerCase();
    const list = this.keywords.filter(k => {
      if (this.activeTab === 'overview') return true;
      if (this.activeTab === 'opportunity' && k.category === 'opportunity') return true;
      if (this.activeTab === 'search' && k.category === 'search') return true;
      if (this.activeTab === 'rising' && k.category === 'rising') return true;
      return false;
    });
    if (!q) return list;
    return list.filter(k => k.term.toLowerCase().includes(q));
  }

  private setupFocusTrap() {
    try {
      const el = this.manageModalRef?.nativeElement;
      if (!el) return;
      this._modalKeydownHandler = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return;
        const focusable = Array.from(el.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])')) as HTMLElement[];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener('keydown', this._modalKeydownHandler);
    } catch (e) { console.warn('setupFocusTrap failed', e); }
  }

  // Get visible items for a specific category (applies search and dropdown filters)
  visibleForCategory(category: 'opportunity'|'search'|'rising'|'overview') {
    const q = this.searchQuery.trim().toLowerCase();
    let list = this.keywords.filter(k => {
      if (category === 'overview') return true;
      return k.category === category;
    });
    // Apply search
    if (q) list = list.filter(k => k.term.toLowerCase().includes(q));
    // Apply volume filter
    const volFilter = this.volumeFilterByCategory[category] || 'all';
    if (volFilter !== 'all') {
      if (volFilter === '0-1k') list = list.filter(k => (k.volume||0) <= 1000);
      if (volFilter === '1k-10k') list = list.filter(k => (k.volume||0) > 1000 && (k.volume||0) <= 10000);
      if (volFilter === '10k-100k') list = list.filter(k => (k.volume||0) > 10000 && (k.volume||0) <= 100000);
      if (volFilter === '100k+') list = list.filter(k => (k.volume||0) > 100000);
    }
    // Overall filter
    const oFilter = this.overallFilterByCategory[category] || 'all';
    if (oFilter !== 'all') {
      if (oFilter === 'low') list = list.filter(k => (k.overall||0) < 40);
      if (oFilter === 'mid') list = list.filter(k => (k.overall||0) >= 40 && (k.overall||0) < 60);
      if (oFilter === 'high') list = list.filter(k => (k.overall||0) >= 60);
    }
    // Apply language filter (if present for this category)
    const langFilter = this.languageFilterByCategory[category] || 'all';
    if (langFilter !== 'all') {
      list = list.filter(k => (k.language||'').toLowerCase() === langFilter.toLowerCase());
    }
    // Apply topic filter
    const topicFilter = this.topicFilterByCategory[category] || 'all';
    if (topicFilter !== 'all') {
      list = list.filter(k => (k.topic||'').toLowerCase() === topicFilter.toLowerCase());
    }
    // Apply time filter for rising category (today/week/month)
    if (category === 'rising' && this.timeFilter && this.timeFilter !== 'all') {
      const tf = this.timeFilter;
      list = list.filter(k => (k.timeBucket || 'month') === tf);
    }
    return list;
  }

  // Managed keywords for the Manage modal (avoid inline filters in template)
  get managedKeywords() {
    return this.keywords.filter(x => this.manageCategory === 'overview' || x.category === this.manageCategory);
  }

  setTab(tab: 'overview'|'opportunity'|'search'|'rising') {
    this.activeTab = tab;
    // reset selection & search
    this.searchQuery = '';
    this.selectAllChecked = false;
    this.keywords.forEach(k => k.checked = false);
  }

  toggleCheck(k: KeywordItem) {
    k.checked = !k.checked;
    // Reset copied if user toggles selection
    if (k.checked) k.copied = false;
    this.updateSelectAllState();
  }

  copyAndHide(k: KeywordItem) {
    if (!k) return;
    this.copyToClipboard(k.term);
    // Mark as copied so the copy button hides
    k.copied = true;
    // Unselect after copying
    k.checked = false;
    // Hide copied status after a short delay
    setTimeout(() => k.copied = false, 2200);
    this.toast('Copied keyword');
  }

  toggleFavorite(k: KeywordItem) {
    k.favorite = !k.favorite;
    this.toast(k.favorite ? 'Added to favorites' : 'Removed from favorites');
  }

  toggleSelectAll(category: 'opportunity'|'search'|'rising'|'overview') {
    const target = !this.selectAllByCategory[category];
    this.selectAllByCategory[category] = target;
    this.visibleForCategory(category).forEach(k => k.checked = target);
  }

  updateSelectAllState() {
    const vis = this.visibleKeywords;
    this.selectAllChecked = vis.length > 0 && vis.every(k => k.checked);
    // Update per-category select all flags
    ['opportunity','search','rising'].forEach((cat: any) => {
      const items = this.visibleForCategory(cat);
      this.selectAllByCategory[cat] = items.length > 0 && items.every(k => k.checked);
    });
  }

  copySelectedByCategory(category: 'opportunity'|'search'|'rising'|'overview') {
    const selected = this.keywords.filter(k => k.checked && (category === 'overview' || k.category === category)).map(k => k.term);
    if (!selected.length) { this.toast('No keywords selected'); return; }
    this.copyToClipboard(selected.join('\n'));
    // After copying, uncheck selected items and reset the select all flag for that category
    this.keywords.forEach(k => { if (k.checked && (category === 'overview' || k.category === category)) k.checked = false; });
    this.selectAllByCategory[category] = false;
    this.toast('Copied selected keywords');
  }

  async copyToClipboard(text: string): Promise<void> {
    if (navigator.clipboard && (navigator.clipboard as any).writeText) {
      try {
        await (navigator.clipboard as any).writeText(text);
        return;
      } catch (e) {
        // fall through to fallback
      }
    }
    this.fallbackCopy(text);
  }

  fallbackCopy(text: string) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { console.error(e); }
    document.body.removeChild(ta);
  }

  // Convenience method used by copy icon buttons to give feedback
  copySingle(k: KeywordItem) {
    this.copyToClipboard(k.term).then(() => this.toast('Copied keyword')).catch(() => this.toast('Copy failed'));
  }

  downloadVisibleCSV(category?: 'opportunity'|'search'|'rising'|'overview') {
    const rows = [['Keyword','Volume','Views','Score']];
    const list = category ? this.visibleForCategory(category) : this.visibleKeywords;
    list.forEach(k => rows.push([k.term, (k.volume||0).toString(), (k.views||0).toString(), (k.overall||'').toString()]));
    const csv = rows.map(r => r.map(c => '"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'keywords.csv'; a.click(); URL.revokeObjectURL(url);
    this.toast('Downloading CSV');
  }

  applySearch() {
    // Check if search query is not empty
    if (!this.searchQuery || this.searchQuery.trim() === '') {
      // this.toast('Please enter a search term.');
      return;
    }

    // Check if user has enough credits
    if (this.userCredits < this.searchCreditsCost) {
      this.toast('Insufficient credits. You need ' + this.searchCreditsCost + ' credits to search.');
      return;
    }

    // Start processing
    this.isProcessing = true;

    // Simulate search processing time
    setTimeout(() => {
      try {
        // Consume credits
        this.userState.consumeCredits(this.searchCreditsCost);
        this.userState.incrementUsage('searches');

        // Update local credits
        this.userCredits -= this.searchCreditsCost;

        // Show success message
        const query = this.searchQuery.trim();
        this.toast(query ? `Found results for "${query}"` : 'Search completed');

        // Stop processing
        this.isProcessing = false;
      } catch (error) {
        this.toast('Search failed. Please try again.');
        this.isProcessing = false;
      }
    }, 2000); // 2 second processing time
  }

  // Manage modal
  @ViewChild('manageInput') manageInput?: ElementRef<HTMLInputElement>;
  @ViewChild('manageModal') manageModalRef?: ElementRef<HTMLDivElement>;
  private _previouslyFocused?: Element | null;
  private _modalKeydownHandler?: (e: KeyboardEvent) => void;
  // (no dynamic template view used; modal is rendered inline/outside container)

  // mobile detection
  isMobile = false;

  constructor(private cd: ChangeDetectorRef, private userState: UserStateService) {}

  ngOnInit(): void {
    this.checkIsMobile();
    this.loadUserCredits();
  }

  @HostListener('window:resize')
  onResize() { this.checkIsMobile(); }

  private checkIsMobile() {
    try {
      if (typeof window === 'undefined') {
        this.isMobile = false;
        return;
      }
      try {
        this.isMobile = window.innerWidth <= 768;
      } catch (e) {
        this.isMobile = false;
      }
    } catch (e) {
      this.isMobile = false;
    }
  }

  private loadUserCredits() {
    this.userState.user$.subscribe(user => {
      this.userCredits = user?.credits || 0;
    });
  }

  openManageModal(category: 'opportunity'|'search'|'rising'|'overview' = 'opportunity') {
    console.debug('openManageModal called for', category);
    this.manageModalOpen = true; this.manageCategory = category;
    // ensure template updates immediately
    try { this.cd.detectChanges(); } catch(e) {}
    // Prevent background scroll while modal is open
    try { document.body.style.overflow = 'hidden'; } catch(e){}
    // Focus input and setup focus trap after the view updates
    setTimeout(() => {
      try { this._previouslyFocused = document.activeElement; this.manageInput?.nativeElement.focus({preventScroll:true} as any); this.setupFocusTrap?.(); } catch (e) {}
    }, 0);
  }
  toggleManageModal(category?: 'opportunity'|'search'|'rising'|'overview') {
    console.debug('toggleManageModal called for', category);
    if (this.manageModalOpen) return this.closeManageModal();
    return this.openManageModal(category || this.manageCategory || 'opportunity');
  }
  closeManageModal() {
    console.debug('closeManageModal called');
    this.manageModalOpen = false;
    this.newKeywordText = '';
    this.manageCategory = 'opportunity';
    try { document.body.style.overflow = ''; } catch(e){}
    // Tear down focus trap and restore focus
    try {
      if (this._modalKeydownHandler) {
        document.removeEventListener('keydown', this._modalKeydownHandler);
        this._modalKeydownHandler = undefined;
      }
      try { (this._previouslyFocused as HTMLElement)?.focus(); } catch (e) {}
    } catch (e) {}
    // Nothing special to destroy; the template handles removal via *ngIf
  }

  // Close modal on Escape anywhere (helps if input doesn't have focus)
  @HostListener('document:keydown.escape', ['$event'])
  handleEscape(e: KeyboardEvent) {
    if (this.manageModalOpen) this.closeManageModal();
  }
  
  // Helper methods used from template to avoid complex inline expressions
  showOpportunityPanel() {
    return this.activeTab === 'opportunity' || this.activeTab === 'overview';
  }
  showSearchPanel() {
    return this.activeTab === 'search' || this.activeTab === 'overview';
  }
  showRisingPanel() {
    return this.activeTab === 'rising' || this.activeTab === 'overview';
  }
  addKeyword() {
    const text = this.newKeywordText.trim();
    if (!text) return this.toast('Enter a keyword');
    const category: any = this.manageCategory || (this.activeTab === 'rising' ? 'rising' : 'opportunity');
    // Prevent duplicates in the same category (case-insensitive)
    const exists = this.keywords.some(k => k.term.toLowerCase() === text.toLowerCase() && k.category === category);
    if (exists) { this.toast('Keyword already exists'); return; }
    // Create a new keyword; volume/overall may be populated later by backend
    this.keywords.unshift({ id: 'k' + (this.keywords.length+1), term: text, category});
    this.newKeywordText = '';
    // Focus back to input for faster additions
    setTimeout(() => { try { this.manageInput?.nativeElement.focus(); } catch (e) {} }, 30);
    this.toast('Keyword added');
  }
  removeKeyword(k: KeywordItem) {
    this.keywords = this.keywords.filter(x => x.id !== k.id);
    this.toast('Keyword removed');
  }

  formatVolume(k: KeywordItem) {
    if (!k.volume && k.volume !== 0) return '-';
    try { return Number(k.volume).toLocaleString(); } catch (e) { return String(k.volume); }
  }

  overallLabel(k: KeywordItem) {
    const v = k.overall || 0;
    if (!k.overall) return '';
    if (v > 80) return 'Excellent';
    if (v > 60) return 'Very high';
    if (v > 40) return 'High';
    if (v > 20) return 'Moderate';
    return 'Low';
  }

  toast(msg: string) {
    this.toastMessage = msg; this.showToast = true; setTimeout(() => this.showToast = false, 2000);
  }

  //   // Toggle Manage modal
  // toggleManageModal(): void {
  //   this.manageModalOpen = !this.manageModalOpen;
  //   this.newKeywordText = '';
  // }
}
