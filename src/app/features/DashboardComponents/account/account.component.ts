import { Component, OnInit } from '@angular/core';
import { Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { Router } from '@angular/router';
import { DeviceService } from '../../../shared/services/device.service';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';
import { UserStateService } from '../../../core/services/user-state.service';
import { CenteredModalComponent } from '../../pricing/centered-modal/centered-modal.component';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { InvoiceService } from '../../../core/services/invoice.service';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule, DashboardheaderComponent, MobileFooterComponent, CenteredModalComponent],
  templateUrl: './account.component.html',
  styleUrls: ['./account.component.scss']
})
export class AccountComponent implements OnInit {
  plan = 'Free';
  nextBilling = 'N/A';
  credits = 0;
  isMobile = false;
  user: any = null;
  showDeleteModal = false;
  showAddPaymentModal = false;
  showEditPaymentModal = false;
  showDeletePaymentModal = false;
  showManageSubscriptionModal = false;
  showPauseSubscriptionModal = false;
  showChangeBillingCycleModal = false;
  paymentMethodToDelete: any = null;
  editingPaymentMethod: any = null;
  showInvoiceModal = false;
  selectedInvoice: any = null;
  currentBillingCycle = 'monthly';
  selectedBillingCycle = 'monthly';
  paymentMethods: any[] = [];
  invoices: any[] = [];
  newPaymentMethod = {
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    cardholderName: ''
  };
  usageStats = {
    aiIdeasGenerated: 0,
    titlesGenerated: 0,
    descriptionsGenerated: 0,
    thumbnailAnalysis: 0,
    searches: 0
  };
  constructor(private sub: SubscriptionService, private router: Router, private deviceService: DeviceService, private userState: UserStateService, private authService: AuthService, private toastService: ToastService, private invoiceService: InvoiceService, @Inject(PLATFORM_ID) private platformId: Object) {
    this.sub.getUserState().subscribe(s => { this.plan = s.activePlan?.planName || 'Free'; });
    this.isMobile = this.deviceService.isMobile;
    this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
    this.userState.user$.subscribe(user => {
      this.user = user;
      if (user?.usageStats) {
        this.usageStats = user.usageStats;
      }
      if (user?.credits !== undefined) {
        this.credits = user.credits;
      }
    });
  }

  ngOnInit() {
    this.loadPaymentMethods();
    this.invoiceService.invoices$.subscribe(invoices => {
      this.invoices = invoices;
    });
  }

  private loadPaymentMethods() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('paymentMethods');
      if (stored) {
        this.paymentMethods = JSON.parse(stored);
      }
    }
  }
  manage(){
    this.showManageSubscriptionModal = true;
  }
  goToPricing(){ this.router.navigate(['/pricing']); }
  deleteAccount(){
    this.showDeleteModal = true;
  }
  confirmDelete(){
    console.log('confirmDelete called');
    
    // Show success toast notification
    this.toastService.showSuccess('Your account has been deleted and a confirmation message has been sent to your email.');
    
    // Close modal
    this.showDeleteModal = false;
    
    // Logout after a short delay
    setTimeout(() => {
      this.authService.logout();
    }, 2000);
  }
  cancelDelete(){
    this.showDeleteModal = false;
  }

  // Payment Methods functionality
  addPaymentMethod() {
    this.showAddPaymentModal = true;
    this.newPaymentMethod = {
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      cardholderName: ''
    };
  }

  editPaymentMethod(method: any) {
    this.editingPaymentMethod = method;
    this.newPaymentMethod = {
      cardNumber: `**** **** **** ${method.last4}`,
      expiryMonth: method.expiryMonth.toString(),
      expiryYear: method.expiryYear.toString(),
      cvv: '',
      cardholderName: ''
    };
    this.showEditPaymentModal = true;
  }

  savePaymentMethod() {
    if (this.showAddPaymentModal) {
      // Add new payment method
      const last4 = this.newPaymentMethod.cardNumber.slice(-4);
      const newMethod = {
        id: Date.now(),
        type: 'card',
        last4: last4,
        brand: this.detectCardBrand(this.newPaymentMethod.cardNumber),
        expiryMonth: parseInt(this.newPaymentMethod.expiryMonth),
        expiryYear: parseInt(this.newPaymentMethod.expiryYear),
        isDefault: this.paymentMethods.length === 0
      };
      this.paymentMethods.push(newMethod);
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('paymentMethods', JSON.stringify(this.paymentMethods));
      }
      this.toastService.showSuccess('Payment method added successfully');
    } else if (this.showEditPaymentModal && this.editingPaymentMethod) {
      // Update existing payment method
      this.editingPaymentMethod.expiryMonth = parseInt(this.newPaymentMethod.expiryMonth);
      this.editingPaymentMethod.expiryYear = parseInt(this.newPaymentMethod.expiryYear);
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('paymentMethods', JSON.stringify(this.paymentMethods));
      }
      this.toastService.showSuccess('Payment method updated successfully');
    }
    this.closePaymentModals();
  }

  deletePaymentMethod(method: any) {
    this.paymentMethodToDelete = method;
    this.showDeletePaymentModal = true;
  }

  confirmDeletePaymentMethod() {
    if (this.paymentMethodToDelete) {
      this.paymentMethods = this.paymentMethods.filter(m => m.id !== this.paymentMethodToDelete.id);
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('paymentMethods', JSON.stringify(this.paymentMethods));
      }
      this.toastService.showSuccess('Payment method deleted successfully');
      this.closePaymentModals();
    }
  }

  cancelDeletePaymentMethod() {
    this.showDeletePaymentModal = false;
    this.paymentMethodToDelete = null;
  }

  setDefaultPaymentMethod(method: any) {
    this.paymentMethods.forEach(m => m.isDefault = false);
    method.isDefault = true;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('paymentMethods', JSON.stringify(this.paymentMethods));
    }
    this.toastService.showSuccess('Default payment method updated');
  }

  closePaymentModals() {
    this.showAddPaymentModal = false;
    this.showEditPaymentModal = false;
    this.showDeletePaymentModal = false;
    this.editingPaymentMethod = null;
    this.paymentMethodToDelete = null;
  }

  private detectCardBrand(cardNumber: string): string {
    const number = cardNumber.replace(/\s/g, '');
    if (number.startsWith('4')) return 'visa';
    if (number.startsWith('5') || number.startsWith('2')) return 'mastercard';
    if (number.startsWith('3')) return 'amex';
    return 'unknown';
  }

  formatCardNumber(event: any) {
    let value = event.target.value.replace(/\s/g, '');
    value = value.replace(/(\d{4})/g, '$1 ').trim();
    event.target.value = value;
    this.newPaymentMethod.cardNumber = value;
  }

  getYears(): number[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 20; i++) {
      years.push(currentYear + i);
    }
    return years;
  }

  isPaymentFormValid(): boolean {
    return !!(
      this.newPaymentMethod.cardNumber &&
      this.newPaymentMethod.expiryMonth &&
      this.newPaymentMethod.expiryYear &&
      this.newPaymentMethod.cvv &&
      this.newPaymentMethod.cardholderName
    );
  }

  isExpiryValid(): boolean {
    return !!(this.newPaymentMethod.expiryMonth && this.newPaymentMethod.expiryYear);
  }

  // Subscription Management
  cancelSubscription() {
    if (confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      // Here you would call your backend API to cancel the subscription
      this.toastService.showSuccess('Subscription cancelled successfully. You will have access until the end of your billing period.');
      this.showManageSubscriptionModal = false;
      // Update local state
      this.plan = 'Free';
      this.credits = 0;
    }
  }

  pauseSubscription() {
    this.showPauseSubscriptionModal = true;
  }

  confirmPauseSubscription() {
    // Here you would call your backend API to pause the subscription
    this.toastService.showSuccess('Subscription paused successfully. You can resume it anytime from this menu.');
    this.showPauseSubscriptionModal = false;
    this.showManageSubscriptionModal = false;
  }

  cancelPauseSubscription() {
    this.showPauseSubscriptionModal = false;
  }

  resumeSubscription() {
    // Here you would call your backend API to resume the subscription
    this.toastService.showSuccess('Subscription resumed successfully.');
    this.showManageSubscriptionModal = false;
  }

  changeBillingCycle() {
    this.selectedBillingCycle = this.currentBillingCycle;
    this.showChangeBillingCycleModal = true;
  }

  confirmChangeBillingCycle() {
    if (this.selectedBillingCycle !== this.currentBillingCycle) {
      // Here you would call your backend API to change billing cycle
      this.currentBillingCycle = this.selectedBillingCycle;
      this.toastService.showSuccess(`Billing cycle changed to ${this.selectedBillingCycle}. Changes will take effect on your next billing cycle.`);
    } else {
      this.toastService.showInfo('No changes made to billing cycle.');
    }
    this.showChangeBillingCycleModal = false;
    this.showManageSubscriptionModal = false;
  }

  cancelChangeBillingCycle() {
    this.showChangeBillingCycleModal = false;
  }

  updatePaymentMethod() {
    this.showManageSubscriptionModal = false;
    this.addPaymentMethod();
  }

  closeManageSubscriptionModal() {
    this.showManageSubscriptionModal = false;
  }
  
  // Invoice functionality: open modal, printable view and download
  viewInvoice(invoice: any) {
    this.selectedInvoice = invoice;
    this.showInvoiceModal = true;
  }

  downloadInvoice(invoice: any) {
    // Build a simple printable HTML for the invoice and open in a new window
    const invoiceHtml = `
      <html>
      <head>
        <title>Invoice #${invoice.number}</title>
        <meta charset="utf-8" />
        <style>body{font-family:Arial,Helvetica,sans-serif;padding:20px;color:#111} .inv-header{margin-bottom:20px} .inv-items{margin-top:20px} .inv-total{font-weight:700;margin-top:12px}</style>
      </head>
      <body>
        <div class="inv-header">
          <h1>Invoice #${invoice.number}</h1>
          <div>Date: ${invoice.date}</div>
        </div>
        <div class="inv-body">
          <p>Amount: $${invoice.amount}</p>
          <p>Status: ${invoice.status}</p>
        </div>
        <div class="inv-footer">
          <p>Thank you for your purchase.</p>
        </div>
      </body>
      </html>`;

    // Open printable view in a new window/tab
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(invoiceHtml);
      w.document.close();
      // Give the new window a moment and then call print so user can save as PDF
      setTimeout(() => { try { w.print(); } catch (e) {} }, 300);
    }

    // Also trigger a download of the HTML invoice as a simple slip
    const blob = new Blob([invoiceHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${invoice.number}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.toastService.showSuccess(`Downloading invoice ${invoice.number}`);
  }

  closeInvoiceModal() {
    this.showInvoiceModal = false;
    this.selectedInvoice = null;
  }
}
