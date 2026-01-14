import { Component, ElementRef, ViewChild, AfterViewChecked, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';

interface ChatMessage {
  text: string;
  sender: 'user' | 'ai';
  time: Date;
  isAdvanced?: boolean;
}

@Component({
  selector: 'app-aichat',
  standalone: true,
  imports: [MobileFooterComponent,CommonModule, FormsModule, DashboardsidebarComponent, DashboardheaderComponent],
  templateUrl: './aichat.component.html',
  styleUrl: './aichat.component.scss'
})
export class AichatComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  currentMode: 'basic' | 'advanced' = 'basic';
  userInput: string = '';
  messages: ChatMessage[] = [];
  isTyping: boolean = false;

  suggestedTopics = [
    'Write a script for a YouTube video about:',
    'Write a YouTube community post about:',
    'Give me 5 video ideas about:',
    'How do I improve my CTR?',
    'Best time to upload shorts?'
  ];

  ngOnInit() {
    this.addAiMessage("Hello! I'm your YouTube AI assistant. How can I help you grow your channel today?");
    // initialize mobile state immediately so header and other mobile-only UI render correctly
    this.checkIsMobile();
  }

  // Mobile detection (SSR-safe)
  isMobile = false;

  @HostListener('window:resize')
  onResize() { this.checkIsMobile(); }

  private checkIsMobile() {
    if (typeof window === 'undefined') { this.isMobile = false; return; }
    try { this.isMobile = window.innerWidth <= 768; } catch (e) { this.isMobile = false; }
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      if (this.scrollContainer) {
        this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
      }
    } catch (err) { }
  }

  switchMode(mode: 'basic' | 'advanced') {
    if (this.currentMode === mode) return;
    this.currentMode = mode;
    this.messages = [];
    if (mode === 'basic') {
      this.addAiMessage("Switched to Basic Mode. Quick and concise answers.");
    } else {
      this.addAiMessage("Switched to Advanced Mode. I will provide detailed analysis and strategic insights.");
    }
  }

  sendMessage(text?: string) {
    const msgText = text || this.userInput.trim();
    if (!msgText) return;

    this.messages.push({
      text: msgText,
      sender: 'user',
      time: new Date()
    });

    this.userInput = '';
    this.isTyping = true;

    setTimeout(() => {
      this.isTyping = false;
      this.generateResponse(msgText);
    }, 1500);
  }

  private addAiMessage(text: string) {
    this.messages.push({
      text: text,
      sender: 'ai',
      time: new Date(),
      isAdvanced: this.currentMode === 'advanced'
    });
  }

  private generateResponse(query: string) {
    const lowerQuery = query.toLowerCase();
    let response = "";

    if (lowerQuery.includes('script')) {
      response = this.currentMode === 'basic'
        ? "Here is a simple script outline:\n1. Hook (0-5s)\n2. Intro\n3. Main Content\n4. CTA"
        : "## 🎬 Professional Video Script Structure\n\n**1. The Hook (0-15s)**\n*Visual:* High energy clip.\n*Audio:* 'Did you know that...' \n\n**2. The Setup**\nExplain the problem you are solving.\n\n**3. The Meat (Content)**\nStep-by-Step breakdown.\n\n**4. The Climax**\nKey takeaway.\n\n**5. Call to Action**\nSubscribe for more.";
    } else if (lowerQuery.includes('idea') || lowerQuery.includes('ideas')) {
      response = `Here are 5 ${this.currentMode === 'advanced' ? 'viral-potential' : ''} video ideas:\n1. "I tried [Trend]"\n2. "The Truth about [Topic]"\n3. "Beginner vs Pro"\n4. "10 Mistakes to avoid"\n5. "Ultimate Guide"`;
    } else if (lowerQuery.includes('ctr') || lowerQuery.includes('click')) {
      response = "To improve CTR: Use bright thumbnails, contrasting colors, and emotive faces. Keep titles under 50 characters.";
    } else if (lowerQuery.includes('hello') || lowerQuery.includes('hi')) {
      response = "Hello there! Ready to create some amazing content?";
    } else {
      if (this.currentMode === 'advanced') {
        response = "That's an interesting topic. Based on current YouTube algorithms, I'd suggest focusing on high-retention editing for this. Would you like me to generate a full keyword report for it?";
      } else {
        response = "I can help with that. Could you provide a bit more detail so I can give you the best advice?";
      }
    }

    this.addAiMessage(response);
  }
}
