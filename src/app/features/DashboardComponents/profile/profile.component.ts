import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DeviceService } from '../../../shared/services/device.service';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { UserStateService } from '../../../core/services/user-state.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, DashboardheaderComponent, MobileFooterComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit, OnDestroy {
  user: any = null;
  editing = false;
  profileImage: string | null = null;
  selectedFileName: string | null = null;
  isMobile = false;
  private deviceSub: any;
  private userSub: Subscription | null = null;
  isProfilePage = true;
  name = '';
  email = '';
  initials = '';
  username = '';
  youtubeChannelName = '';
  youtubeChannelUrl = '';
  channelCategory = '';
  channelLanguage = '';
  targetCountry = '';
  nicheTags = '';
  channelConnected = false;
  createdAt: Date | null = null;
  lastLogin: Date | null = null;
  credits = 0;
  planName: string | null = null;
  usageStats = {
    aiIdeasGenerated: 0,
    titlesGenerated: 0,
    descriptionsGenerated: 0,
    thumbnailAnalysis: 0,
    searches: 0
  };

  constructor(private userState: UserStateService, private deviceService: DeviceService, private router: Router) {
    this.userSub = this.userState.user$.subscribe(user => {
      this.user = user;
      this.credits = user?.credits || 0;
      this.planName = user?.plan?.name || null;
      this.usageStats = user?.usageStats || this.usageStats;
      this.email = user?.email || this.email;
    });

    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  ngOnInit() {
    // load basic data from auth or local storage
    const ai = this.user || {};
    if (ai?.name) { this.name = ai.name; this.email = ai.email || this.email; }
    if (ai?.email) { this.email = ai.email; }
    this.initials = this.name.split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase();

    const stored = this.loadProfile();
    if (stored) {
      this.username = stored.username || this.username;
      this.profileImage = stored.profileImage || this.profileImage;
      this.selectedFileName = stored.selectedFileName || this.selectedFileName;
      this.youtubeChannelName = stored.youtubeChannelName || this.youtubeChannelName;
      this.youtubeChannelUrl = stored.youtubeChannelUrl || this.youtubeChannelUrl;
      this.channelCategory = stored.channelCategory || this.channelCategory;
      this.channelLanguage = stored.channelLanguage || this.channelLanguage;
      this.targetCountry = stored.targetCountry || this.targetCountry;
      this.nicheTags = stored.nicheTags || this.nicheTags;
      this.channelConnected = stored.channelConnected || this.channelConnected;
      if (stored.createdAt) this.createdAt = new Date(stored.createdAt);
      if (stored.lastLogin) this.lastLogin = new Date(stored.lastLogin);
    }

    // if fields are empty, show dummy placeholders so the screen is populated for demo
    if (!this.youtubeChannelName) this.youtubeChannelName = 'Demo Channel';
    if (!this.youtubeChannelUrl) this.youtubeChannelUrl = 'https://youtube.com/channel/demo';
    if (!this.channelCategory) this.channelCategory = 'Education';
    if (!this.channelLanguage) this.channelLanguage = 'English';
    if (!this.targetCountry) this.targetCountry = '-';
    if (!this.nicheTags) this.nicheTags = 'tag1, tag2';

    // fill basic profile dummy data when empty so UI shows content
    if (!this.username) this.username = 'demo_user';
    if (!this.email) this.email = 'demo@example.com';
    if (!this.name || this.name === 'User') this.name = 'Demo User';
    this.initials = this.name.split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase();
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  private loadProfile() {
    try { return JSON.parse(localStorage.getItem('profile_data') || 'null'); } catch { return null; }
  }

  private saveProfile() {
    const obj = {
      username: this.username,
      profileImage: this.profileImage,
      selectedFileName: this.selectedFileName,
      youtubeChannelName: this.youtubeChannelName,
      youtubeChannelUrl: this.youtubeChannelUrl,
      channelCategory: this.channelCategory,
      channelLanguage: this.channelLanguage,
      targetCountry: this.targetCountry,
      nicheTags: this.nicheTags,
      channelConnected: this.channelConnected,
      createdAt: this.createdAt,
      lastLogin: this.lastLogin
    };
    localStorage.setItem('profile_data', JSON.stringify(obj));
  }

  onFile(e: any) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    this.selectedFileName = f.name;
    const reader = new FileReader();
    reader.onload = () => { this.profileImage = reader.result as string; this.saveProfile(); };
    reader.readAsDataURL(f);
  }

  removeImage() { this.profileImage = null; this.selectedFileName = null; localStorage.removeItem('profile_image'); this.saveProfile(); }

  save() {
    this.editing = false;
    this.saveProfile();
  }

  cancel() { this.editing = false; const s = this.loadProfile(); if (s) { this.username = s.username || ''; this.youtubeChannelName = s.youtubeChannelName || ''; this.youtubeChannelUrl = s.youtubeChannelUrl || ''; this.channelCategory = s.channelCategory || ''; this.channelLanguage = s.channelLanguage || ''; this.targetCountry = s.targetCountry || ''; this.nicheTags = s.nicheTags || ''; } }

  connectChannel() {
    // placeholder: simulate connecting
    this.channelConnected = true;
    if (!this.youtubeChannelName) this.youtubeChannelName = 'Demo Channel';
    if (!this.youtubeChannelUrl) this.youtubeChannelUrl = 'https://youtube.com/channel/demo';
    this.saveProfile();
    alert('Connected (demo)');
  }

  disconnectChannel() { this.channelConnected = false; this.saveProfile(); alert('Channel disconnected'); }

  buyMoreCredits() {
    this.router.navigate(['/pricing']);
  }

  upgradePlan() {
    this.router.navigate(['/pricing']);
  }

  ngOnDestroy(): void {
    this.deviceSub?.unsubscribe();
    this.userSub?.unsubscribe();
  }
}
