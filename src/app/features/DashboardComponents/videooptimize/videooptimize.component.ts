import { Component, HostListener, OnInit } from '@angular/core';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { CreditsDisplayComponent } from '../../../shared/components/credits-display/credits-display.component';
import { UserStateService } from '../../../core/services/user-state.service';
import { ToastService } from '../../../core/services/toast.service';
import jsPDF from 'jspdf';
interface Video {
  id: string;
  title: string;
  views: number;
  uploadDate: string;
  thumbnail: string;
  type: 'video' | 'short';
}

@Component({
  selector: 'app-videooptimize',
  standalone: true,
  imports: [DashboardheaderComponent, DashboardsidebarComponent, MobileFooterComponent, CreditsDisplayComponent, CommonModule, FormsModule],
  templateUrl: './videooptimize.component.html',
  styleUrl: './videooptimize.component.scss'
})
export class VideooptimizeComponent implements OnInit {
  viewType: string = 'videos';

  constructor(private userStateService: UserStateService, private toastService: ToastService) {}

  // Mobile flag
  isMobile = false;

  // Dummy video data (10 videos + 5 shorts)
  allVideos: Video[] = [
    { id: '1', title: 'Kurulus Osman Episode 123 Trailer 2', views: 104, uploadDate: '2 years ago', thumbnail: 'assets/video1.jpg', type: 'video' },
    { id: '2', title: 'kurulus osman episode 27 urdu subtitles |Common Sky|', views: 136, uploadDate: '5 years ago', thumbnail: 'assets/video2.jpg', type: 'video' },
    { id: '3', title: 'Best YouTube Optimization Tips 2024', views: 5240, uploadDate: '3 months ago', thumbnail: 'assets/video3.jpg', type: 'video' },
    { id: '4', title: 'How to Grow Your Channel Fast', views: 12560, uploadDate: '1 month ago', thumbnail: 'assets/video4.jpg', type: 'video' },
    { id: '5', title: 'Top 10 Video Ideas for Beginners', views: 3450, uploadDate: '6 months ago', thumbnail: 'assets/video5.jpg', type: 'video' },
    { id: '6', title: 'Thumbnail Design Secrets Revealed', views: 8920, uploadDate: '2 months ago', thumbnail: 'assets/video6.jpg', type: 'video' },
    { id: '7', title: 'Complete SEO Guide for YouTube', views: 15600, uploadDate: '3 weeks ago', thumbnail: 'assets/video7.jpg', type: 'video' },
    { id: '8', title: 'Editing Software Comparison 2024', views: 4520, uploadDate: '4 weeks ago', thumbnail: 'assets/video8.jpg', type: 'video' },
    { id: '9', title: 'Monetization Tips & Tricks', views: 6780, uploadDate: '1 week ago', thumbnail: 'assets/video9.jpg', type: 'video' },
    { id: '10', title: 'Behind the Scenes Production Setup', views: 2340, uploadDate: '5 days ago', thumbnail: 'assets/video10.jpg', type: 'video' },
    { id: 's1', title: 'Quick Editing Tips', views: 45000, uploadDate: '2 days ago', thumbnail: 'assets/short1.jpg', type: 'short' },
    { id: 's2', title: 'Viral Thumbnail Design', views: 89000, uploadDate: '1 day ago', thumbnail: 'assets/short2.jpg', type: 'short' },
    { id: 's3', title: 'Top Hashtags for Growth', views: 32000, uploadDate: '3 days ago', thumbnail: 'assets/short3.jpg', type: 'short' },
    { id: 's4', title: 'Analytics Breakdown', views: 56000, uploadDate: '4 days ago', thumbnail: 'assets/short4.jpg', type: 'short' },
    { id: 's5', title: 'Trending Music for Videos', views: 67000, uploadDate: '5 days ago', thumbnail: 'assets/short5.jpg', type: 'short' }
  ];

  // Get filtered videos based on current view type
  getFilteredVideos(): Video[] {
    const type = this.viewType === 'videos' ? 'video' : 'short';
    return this.allVideos.filter(v => v.type === type);
  }

  ngOnInit(): void {
    this.checkIsMobile();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkIsMobile();
  }

  private checkIsMobile() {
    if (typeof window === 'undefined') {
      this.isMobile = false;
      return;
    }
    try {
      this.isMobile = window.innerWidth <= 768;
    } catch (e) {
      this.isMobile = false;
    }
  }

  // Toggle between Videos and Shorts
  setViewType(type: 'videos' | 'shorts'): void {
    this.viewType = type;
  }

  // Score modal state
  showScoreModal = false;
  selectedVideoForScore: Video | null = null;
  scoreData = {
    titleScore: 0,
    thumbnailScore: 0,
    descriptionScore: 0,
    tagsScore: 0
  };

  // Full analysis modal state
  showFullAnalysisModal = false;
  fullAnalysisData: any = null;

  // Handle score button click
  onScoreVideo(video: Video): void {
    // Check if user has enough credits (cost: 1 credit)
    try {
      this.userStateService.consumeCredits(1);
      this.userStateService.incrementUsage('videoScoreAnalysis');
    } catch (error) {
      this.toastService.showError('Insufficient credits! Please upgrade your plan to continue.');
      return;
    }

    this.selectedVideoForScore = video;
    this.showScoreModal = true;
    this.generateScores();
    this.toastService.showSuccess('Video scored successfully! 1 credit consumed.');
  }

  // Generate dummy scores for the video
  generateScores(): void {
    this.scoreData = {
      titleScore: Math.floor(Math.random() * 40) + 60,      // 60-100
      thumbnailScore: Math.floor(Math.random() * 40) + 60,
      descriptionScore: Math.floor(Math.random() * 35) + 50,
      tagsScore: Math.floor(Math.random() * 40) + 60
    };
  }

  // Close score modal
  closeScoreModal(): void {
    this.showScoreModal = false;
    this.selectedVideoForScore = null;
  }

  // Get Full Analysis functionality
  onGetFullAnalysis(): void {
    if (!this.selectedVideoForScore) return;

    // Check if user has enough credits (cost: 2 credits for full analysis)
    try {
      this.userStateService.consumeCredits(2);
      this.userStateService.incrementUsage('fullVideoAnalysis');
    } catch (error) {
      this.toastService.showError('Insufficient credits! Please upgrade your plan to get full analysis.');
      return;
    }

    this.generateFullAnalysis();
    this.showFullAnalysisModal = true;
    this.closeScoreModal(); // Close the basic score modal
    this.toastService.showSuccess('Full analysis generated! 2 credits consumed.');
  }

  // Generate comprehensive full analysis data
  generateFullAnalysis(): void {
    if (!this.selectedVideoForScore) return;

    const video = this.selectedVideoForScore;
    const baseScores = this.scoreData;

    this.fullAnalysisData = {
      video: video,
      overallScore: this.getOverallScore(),
      detailedScores: {
        title: {
          score: baseScores.titleScore,
          analysis: this.getTitleAnalysis(baseScores.titleScore, video.title),
          recommendations: this.getTitleRecommendations(baseScores.titleScore)
        },
        thumbnail: {
          score: baseScores.thumbnailScore,
          analysis: this.getThumbnailAnalysis(baseScores.thumbnailScore),
          recommendations: this.getThumbnailRecommendations(baseScores.thumbnailScore)
        },
        description: {
          score: baseScores.descriptionScore,
          analysis: this.getDescriptionAnalysis(baseScores.descriptionScore),
          recommendations: this.getDescriptionRecommendations(baseScores.descriptionScore)
        },
        tags: {
          score: baseScores.tagsScore,
          analysis: this.getTagsAnalysis(baseScores.tagsScore),
          recommendations: this.getTagsRecommendations(baseScores.tagsScore)
        }
      },
      seoMetrics: this.generateSEOMetrics(video),
      competitorAnalysis: this.generateCompetitorAnalysis(video),
      trendAnalysis: this.generateTrendAnalysis(video),
      performancePrediction: this.generatePerformancePrediction()
    };
  }

  // Close full analysis modal
  closeFullAnalysisModal(): void {
    this.showFullAnalysisModal = false;
    this.fullAnalysisData = null;
  }

  // Get score details for template
  getScoreDetails(): any[] {
    if (!this.fullAnalysisData) return [];
    const details = this.fullAnalysisData.detailedScores;
    return [
      { label: 'Title Optimization', value: details.title.score, analysis: details.title.analysis, recommendations: details.title.recommendations },
      { label: 'Thumbnail Quality', value: details.thumbnail.score, analysis: details.thumbnail.analysis, recommendations: details.thumbnail.recommendations },
      { label: 'Description SEO', value: details.description.score, analysis: details.description.analysis, recommendations: details.description.recommendations },
      { label: 'Tags Strategy', value: details.tags.score, analysis: details.tags.analysis, recommendations: details.tags.recommendations }
    ];
  }

  // Export analysis as PDF (placeholder)
  exportAnalysis(): void {
    if (!this.fullAnalysisData) return;

    const doc = new jsPDF();
    const data = this.fullAnalysisData;
    let yPosition = 20;

    // Title
    doc.setFontSize(20);
    doc.setTextColor(102, 126, 234);
    doc.text('Complete Video Analysis Report', 20, yPosition);
    yPosition += 20;

    // Video Overview
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Video Overview', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Title: ${data.video.title}`, 20, yPosition);
    yPosition += 8;
    doc.text(`Views: ${data.video.views.toLocaleString()} • Uploaded: ${data.video.uploadDate}`, 20, yPosition);
    yPosition += 8;
    doc.text(`Overall Score: ${data.overallScore}/100`, 20, yPosition);
    yPosition += 15;

    // Detailed Scores
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Detailed Performance Analysis', 20, yPosition);
    yPosition += 10;

    const scores = this.getScoreDetails();
    scores.forEach(score => {
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`${score.label}: ${score.value}/100`, 20, yPosition);
      yPosition += 8;

      // Split analysis text to fit page width
      const analysisLines = doc.splitTextToSize(score.analysis, 170);
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(analysisLines, 25, yPosition);
      yPosition += analysisLines.length * 5 + 5;

      // Recommendations
      if (score.recommendations.length > 0) {
        doc.setFontSize(11);
        doc.setTextColor(255, 215, 0);
        doc.text('Recommendations:', 25, yPosition);
        yPosition += 8;

        score.recommendations.forEach((rec: string) => {
          doc.setFontSize(10);
          doc.setTextColor(100, 100, 100);
          const recLines = doc.splitTextToSize(`• ${rec}`, 165);
          doc.text(recLines, 30, yPosition);
          yPosition += recLines.length * 5 + 2;
        });
      }
      yPosition += 5;
    });

    // New page for SEO Metrics
    doc.addPage();
    yPosition = 20;

    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('SEO Performance Metrics', 20, yPosition);
    yPosition += 15;

    const seoMetrics = data.seoMetrics;
    const metrics = [
      { label: 'Keyword Density', value: `${seoMetrics.keywordDensity}%` },
      { label: 'Readability Score', value: `${seoMetrics.readabilityScore}/100` },
      { label: 'Search Volume', value: seoMetrics.searchVolume.toLocaleString() },
      { label: 'Competition Level', value: seoMetrics.competitionLevel },
      { label: 'CTR Potential', value: `${seoMetrics.clickThroughRate}%` },
      { label: 'Average Position', value: `#${seoMetrics.averagePosition}` }
    ];

    metrics.forEach(metric => {
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`${metric.label}:`, 20, yPosition);
      doc.text(metric.value, 120, yPosition);
      yPosition += 10;
    });

    yPosition += 10;

    // Competitor Analysis
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Competitor Analysis', 20, yPosition);
    yPosition += 15;

    const compData = data.competitorAnalysis;
    doc.setFontSize(12);
    doc.text(`Market Average Views: ${compData.averageViews.toLocaleString()}`, 20, yPosition);
    yPosition += 8;
    doc.text(`Average Engagement: ${compData.averageEngagement}%`, 20, yPosition);
    yPosition += 8;
    doc.text(`Your Market Share: ${compData.marketShare}%`, 20, yPosition);
    yPosition += 15;

    doc.setFontSize(14);
    doc.text('Top Performing Similar Videos:', 20, yPosition);
    yPosition += 10;

    compData.topCompetitors.forEach((comp: any, index: number) => {
      doc.setFontSize(11);
      doc.text(`${index + 1}. ${comp.title}`, 25, yPosition);
      doc.text(`${comp.views.toLocaleString()} views`, 150, yPosition);
      yPosition += 8;
    });

    // New page for Trends and Predictions
    doc.addPage();
    yPosition = 20;

    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Trend & Algorithm Insights', 20, yPosition);
    yPosition += 15;

    const trends = data.trendAnalysis;
    doc.setFontSize(14);
    doc.text('Trending Topics:', 20, yPosition);
    yPosition += 10;

    trends.trendingTopics.forEach((topic: string) => {
      doc.setFontSize(11);
      doc.text(`• ${topic}`, 25, yPosition);
      yPosition += 8;
    });

    yPosition += 10;
    doc.setFontSize(14);
    doc.text('Seasonal Trends:', 20, yPosition);
    yPosition += 10;

    trends.seasonalTrends.forEach((trend: string) => {
      doc.setFontSize(11);
      doc.text(`• ${trend}`, 25, yPosition);
      yPosition += 8;
    });

    yPosition += 10;
    doc.setFontSize(14);
    doc.text('Key Algorithm Factors:', 20, yPosition);
    yPosition += 10;

    trends.algorithmFactors.forEach((factor: string) => {
      doc.setFontSize(11);
      doc.text(`• ${factor}`, 25, yPosition);
      yPosition += 8;
    });

    // Performance Prediction
    yPosition += 15;
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Performance Prediction', 20, yPosition);
    yPosition += 15;

    const prediction = data.performancePrediction;
    doc.setFontSize(12);
    doc.text(`Time Frame: ${prediction.timeFrame}`, 20, yPosition);
    yPosition += 8;
    doc.text(`Confidence Level: ${prediction.confidence}%`, 20, yPosition);
    yPosition += 15;

    const predictions = [
      { label: 'Predicted Views', value: prediction.predictedViews.toLocaleString() },
      { label: 'New Subscribers', value: prediction.predictedSubscribers.toString() },
      { label: 'Estimated Revenue', value: `$${prediction.predictedRevenue}` }
    ];

    predictions.forEach(pred => {
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`${pred.label}:`, 20, yPosition);
      doc.text(pred.value, 120, yPosition);
      yPosition += 10;
    });

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Generated by TubeYTrend AI Video Idea Generator - Page ${i} of ${pageCount}`, 20, 285);
      doc.text(new Date().toLocaleDateString(), 170, 285);
    }

    // Save the PDF
    const fileName = `video-analysis-${data.video.title.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
    doc.save(fileName);
  }

  // Get overall score (average)
  getOverallScore(): number {
    const scores = Object.values(this.scoreData);
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  // Get score color (green for high, yellow for medium, red for low)
  getScoreColor(score: number): string {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  }

  // Detailed Analysis Methods
  private getTitleAnalysis(score: number, title: string): string {
    if (score >= 80) {
      return `Excellent title! "${title}" contains relevant keywords and is engaging.`;
    } else if (score >= 60) {
      return `Good title, but could be improved. "${title}" has some keywords but lacks specificity.`;
    } else {
      return `Poor title performance. "${title}" needs more relevant keywords and better structure.`;
    }
  }

  private getTitleRecommendations(score: number): string[] {
    const recommendations = [];
    if (score < 80) {
      recommendations.push("Include primary keywords at the beginning");
      recommendations.push("Add numbers or specific details");
      recommendations.push("Keep under 60 characters for full display");
      recommendations.push("Use power words like 'Best', 'Ultimate', 'Complete'");
    }
    return recommendations;
  }

  private getThumbnailAnalysis(score: number): string {
    if (score >= 80) {
      return "Outstanding thumbnail design with excellent visual appeal and clear messaging.";
    } else if (score >= 60) {
      return "Decent thumbnail, but could benefit from more contrast and clearer text.";
    } else {
      return "Thumbnail needs significant improvement in design and visual impact.";
    }
  }

  private getThumbnailRecommendations(score: number): string[] {
    const recommendations = [];
    if (score < 80) {
      recommendations.push("Use high contrast colors for better visibility");
      recommendations.push("Add clear, readable text overlays");
      recommendations.push("Include faces or emotional expressions");
      recommendations.push("Use bright, eye-catching colors");
      recommendations.push("Ensure 1280x720 resolution for best quality");
    }
    return recommendations;
  }

  private getDescriptionAnalysis(score: number): string {
    if (score >= 80) {
      return "Comprehensive description with excellent SEO optimization and clear value proposition.";
    } else if (score >= 60) {
      return "Basic description present, but could include more keywords and detailed information.";
    } else {
      return "Description is inadequate and needs significant expansion with relevant keywords.";
    }
  }

  private getDescriptionRecommendations(score: number): string[] {
    const recommendations = [];
    if (score < 80) {
      recommendations.push("Write detailed descriptions (150-200 words)");
      recommendations.push("Include primary and secondary keywords naturally");
      recommendations.push("Add timestamps for better navigation");
      recommendations.push("Include calls-to-action and links");
      recommendations.push("Add relevant hashtags at the end");
    }
    return recommendations;
  }

  private getTagsAnalysis(score: number): string {
    if (score >= 80) {
      return "Excellent tag strategy with comprehensive keyword coverage and proper tag hierarchy.";
    } else if (score >= 60) {
      return "Basic tagging present, but could benefit from more specific and long-tail keywords.";
    } else {
      return "Insufficient tagging strategy that severely limits discoverability.";
    }
  }

  private getTagsRecommendations(score: number): string[] {
    const recommendations = [];
    if (score < 80) {
      recommendations.push("Use 10-15 relevant tags per video");
      recommendations.push("Include long-tail keywords for better targeting");
      recommendations.push("Add trending and seasonal tags");
      recommendations.push("Use variations of your main keywords");
      recommendations.push("Include location-based tags if relevant");
    }
    return recommendations;
  }

  private generateSEOMetrics(video: Video): any {
    return {
      keywordDensity: Math.floor(Math.random() * 20) + 10,
      readabilityScore: Math.floor(Math.random() * 30) + 70,
      searchVolume: Math.floor(Math.random() * 50000) + 10000,
      competitionLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      clickThroughRate: Math.floor(Math.random() * 20) + 5,
      averagePosition: Math.floor(Math.random() * 20) + 1
    };
  }

  private generateCompetitorAnalysis(video: Video): any {
    return {
      topCompetitors: [
        { title: "Similar Video 1", views: Math.floor(Math.random() * 100000) + 50000 },
        { title: "Similar Video 2", views: Math.floor(Math.random() * 100000) + 50000 },
        { title: "Similar Video 3", views: Math.floor(Math.random() * 100000) + 50000 }
      ],
      averageViews: Math.floor(Math.random() * 50000) + 25000,
      averageEngagement: Math.floor(Math.random() * 20) + 5,
      marketShare: Math.floor(Math.random() * 10) + 1
    };
  }

  private generateTrendAnalysis(video: Video): any {
    return {
      trendingTopics: ['AI Content', 'Tutorial Videos', 'Review Content', 'How-to Guides', 'Entertainment'],
      seasonalTrends: ['Q4 peaks for educational content', 'Summer entertainment surge', 'Back-to-school tutorials'],
      algorithmFactors: ['Watch time', 'Audience retention', 'Click-through rate', 'Engagement rate'],
      predictedGrowth: Math.floor(Math.random() * 50) + 25
    };
  }

  private generatePerformancePrediction(): any {
    const currentViews = this.selectedVideoForScore?.views || 0;
    return {
      predictedViews: Math.floor(currentViews * (1 + Math.random() * 2)),
      predictedSubscribers: Math.floor(Math.random() * 1000) + 100,
      predictedRevenue: Math.floor(Math.random() * 500) + 50,
      timeFrame: 'Next 30 days',
      confidence: Math.floor(Math.random() * 30) + 70
    };
  }

}
