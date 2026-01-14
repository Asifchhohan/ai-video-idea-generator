import { Component, OnDestroy } from '@angular/core';
import { DeviceService } from '../../../shared/services/device.service';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';

interface OutlierItem {
  id: string;
  videoTitle: string;
  metric: string; // e.g., Views, Watch time, CTR
  value: number;
  topic?: string;
  changePercent?: string;
  severity?: 'low'|'mid'|'high';
  checked?: boolean;
  favorite?: boolean;
  copied?: boolean;
}

@Component({
  selector: 'app-outliers',
  standalone: true,
  imports: [DashboardsidebarComponent, DashboardheaderComponent, MobileFooterComponent, CommonModule, FormsModule],
  templateUrl: './outliers.component.html',
  styleUrls: ['./outliers.component.scss']
})
export class OutliersComponent implements OnDestroy {
  isMobile = false;
  private deviceSub: any;
  searchQuery = '';
  metricFilter: 'all'|'views'|'watchTime'|'ctr' = 'all';
  severityFilter: 'all'|'low'|'mid'|'high' = 'all';
  topicFilter: 'all'|'Cricket'|'Gaming'|'Music'|'News' = 'all';
  selectAllChecked = false;
  showToast = false;
  toastMessage = '';

  // Demo data
  items: OutlierItem[] = [
    { id: 'o1', videoTitle: 'How to make thumbnails', metric: 'views', value: 12000, changePercent: '↑ 120%', severity: 'high', topic: 'How-to' },
    { id: 'o2', videoTitle: 'GTA 6 leaks discussion', metric: 'views', value: 8000, changePercent: '↑ 90%', severity: 'mid', topic: 'Gaming' },
    { id: 'o3', videoTitle: 'Quick cooking hacks', metric: 'watchTime', value: 5400, changePercent: '↓ 20%', severity: 'low', topic: 'How-to' },
    { id: 'o4', videoTitle: 'Daily news roundup', metric: 'ctr', value: 4.2, changePercent: '↑ 60%', severity: 'high', topic: 'News' },
    { id: 'o5', videoTitle: 'Beginner guitar lesson', metric: 'watchTime', value: 2200, changePercent: '↑ 15%', severity: 'mid', topic: 'Music' },
    { id: 'o6', videoTitle: 'Cricket World Cup highlights', metric: 'views', value: 45200, changePercent: '↑ 400%', severity: 'high', topic: 'Cricket' },
    { id: 'o7', videoTitle: 'Cricket batting drills', metric: 'watchTime', value: 8200, changePercent: '↑ 80%', severity: 'mid', topic: 'Cricket' }
  ];

  get visibleItems() {
    const q = this.searchQuery.trim().toLowerCase();
    let list = this.items.slice();
    if (this.metricFilter !== 'all') list = list.filter(i => i.metric === this.metricFilter);
    if (this.severityFilter !== 'all') list = list.filter(i => i.severity === this.severityFilter);
    if (q) list = list.filter(i => i.videoTitle.toLowerCase().includes(q) || i.metric.toLowerCase().includes(q) || (i.topic||'').toLowerCase().includes(q));
    // topic filter
    if (this.topicFilter !== 'all') list = list.filter(i => (i.topic||'').toLowerCase() === this.topicFilter.toLowerCase());
    return list;
  }

  constructor(private deviceService: DeviceService) {
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  toggleCheck(item: OutlierItem) {
    item.checked = !item.checked;
    // when selecting/unselecting, reflect that in the copy icon visual state
    item.copied = !!item.checked;
    this.updateSelectAllState();
  }

  toggleSelectAll() {
    const target = !this.selectAllChecked;
    this.selectAllChecked = target;
    this.visibleItems.forEach(i => i.checked = target);
  }

  updateSelectAllState() {
    const vis = this.visibleItems;
    this.selectAllChecked = vis.length > 0 && vis.every(i => i.checked);
  }

  copySingle(item: OutlierItem) {
    // toggle copied state when clicking the icon; keep state until unselected
    const willCopy = !item.copied;
    item.copied = willCopy;
    if (willCopy) {
      this.copyToClipboard(item.videoTitle + '\nMetric: ' + item.metric + '\nValue: ' + item.value + (item.topic ? '\nTopic: ' + item.topic : ''));
      this.toast('Copied item', 'success');
    } else {
      this.toast('Copy cleared', 'info');
    }
  }

  copySelected() {
    const selectedItems = this.items.filter(i => i.checked);
    const sel = selectedItems.map(i => i.videoTitle + ' — ' + i.metric + ': ' + i.value + (i.topic ? ' ('+i.topic+')' : ''));
    if (!sel.length) return this.toast('No items selected', 'info');
    this.copyToClipboard(sel.join('\n'));
    // flash copied state for visual feedback
    selectedItems.forEach(i => { i.copied = true; i.checked = false; setTimeout(() => i.copied = false, 1400); });
    this.selectAllChecked = false;
    this.toast('Copied selected items', 'success');
  }

  downloadVisibleCSV() {
    const rows = [['Video Title','Metric','Value','Change','Severity','Topic']];
    this.visibleItems.forEach(i => rows.push([i.videoTitle, i.metric, String(i.value), i.changePercent || '', i.severity || '', i.topic || '']));
    const csv = rows.map(r => r.map(c => '"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'outliers.csv'; a.click(); URL.revokeObjectURL(url);
    this.toast('Downloading CSV', 'success');
  }

  toggleFavorite(i: OutlierItem) { i.favorite = !i.favorite; this.toast(i.favorite ? 'Marked favorite' : 'Unmarked favorite'); }

  copyToClipboard(text: string) {
    if (navigator.clipboard && (navigator.clipboard as any).writeText) {
      (navigator.clipboard as any).writeText(text).catch(() => this.fallbackCopy(text));
      return;
    }
    this.fallbackCopy(text);
  }

  fallbackCopy(text: string) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch(e) { console.error(e); }
    document.body.removeChild(ta);
  }

  toast(msg: string, type: 'info'|'success'|'error' = 'info') {
    this.toastMessage = msg; this.toastType = type; this.showToast = true; setTimeout(() => this.showToast = false, 2000);
  }

  toastType: 'info'|'success'|'error' = 'info';
  ngOnDestroy(): void {
    if (this.deviceSub && typeof this.deviceSub.unsubscribe === 'function') this.deviceSub.unsubscribe();
  }
}
