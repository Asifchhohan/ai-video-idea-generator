import { Component, OnInit, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DashboardsidebarComponent } from '../DashboardComponents/dashboardsidebar/dashboardsidebar.component';
import { CommonModule } from '@angular/common';
import { PricingService } from '../../core/services/pricing.service';
import { Router } from '@angular/router';
import { SubscriptionService } from '../../core/services/subscription.service';
import { CheckoutPageComponent } from './checkout-page/checkout-page.component';
import { ViewAllPlansComponent } from './view-all-plans/view-all-plans.component';
import { CenteredModalComponent } from './centered-modal/centered-modal.component';
import { DashboardheaderComponent } from '../DashboardComponents/dashboardheader/dashboardheader.component';
import { MobileFooterComponent } from '../../layouts/mobile-footer/mobile-footer.component';
import { Plan } from '../../core/models/plan.model';
import { Addon } from '../../core/models/addon.model';
import { FormsModule } from '@angular/forms';
import { UserStateService } from '../../core/services/user-state.service';
import { PaymentService } from '../../core/services/payment.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { ToastService } from '../../core/services/toast.service';
import { DeviceService } from '../../shared/services/device.service';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [MobileFooterComponent,DashboardheaderComponent,CommonModule, FormsModule, DashboardsidebarComponent, CheckoutPageComponent, ViewAllPlansComponent, CenteredModalComponent],
  templateUrl: './pricing.component.html',
  styleUrls: ['./pricing.component.scss']
})
export class PricingComponent implements OnInit {
  get plans() { return this.pricing.getPlans(); }
  get addons() { return this.pricing.getAddons(); }
  showInlineCheckout = false;
  showAllPlans = false;
  showModal = false;
  checkoutPlan: Plan | null = null;

  // Purchase flow
  currentStep = 1; // 1: package, 2: user info, 3: payment, 4: processing, 5: success
  selectedPackage: Plan | null = null;
  selectedAddons: Addon[] = [];
  totalCredits = 0;
  totalAmount = 0;
  userInfo = { name: '', email: '', phone: '', address: '' };
  paymentMethods: any[] = [];
  selectedPaymentMethod: any = null;
  newPaymentMethod = { cardNumber: '', expiryMonth: '', expiryYear: '', cvv: '', cardholderName: '' };
  isProcessing = false;
  purchaseSuccess = false;

  // toast state
  toastMessage = '';
  showToast = false;

  constructor(
    private pricing: PricingService,
    private router: Router,
    private subscriptionService: SubscriptionService,
    private userState: UserStateService,
    private paymentService: PaymentService,
    private invoiceService: InvoiceService,
    private toastService: ToastService,
    private deviceService: DeviceService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Mobile detection (client-side only, SSR-safe)
  isMobile = false;

  ngOnInit(): void {
    this.checkIsMobile();
    this.loadUserInfo();
    this.loadPaymentMethods();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkIsMobile();
  }

  private checkIsMobile() {
    if (typeof window === 'undefined') { this.isMobile = false; return; }
    try { this.isMobile = window.innerWidth <= 768; } catch (e) { this.isMobile = false; }
  }

  private loadUserInfo() {
    this.userState.user$.subscribe(user => {
      if (user) {
        this.userInfo.name = user.name || '';
        this.userInfo.email = user.email || '';
      }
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

  private savePaymentMethods() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('paymentMethods', JSON.stringify(this.paymentMethods));
    }
  }

  goToCheckout(planId: string) {
    this.selectedPackage = this.pricing.getPlan(planId) || null;
    this.selectedAddons = [];
    this.calculateTotals();
    if (this.selectedPackage) {
      this.currentStep = 1; // Start from package selection
      this.showModal = true;
    }
  }

  nextStep() {
    if (this.currentStep === 1 && !this.selectedPackage) {
      this.toastService.showInfo('Please select at least one package');
      return;
    }
    if (this.currentStep < 5) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  submitUserInfo() {
    // Validate
    if (!this.userInfo.name || !this.userInfo.email) {
      this.toastService.showError('Please fill in required fields');
      return;
    }
    // Update user state
    this.userState.updateUserInfo(this.userInfo);
    this.nextStep();
  }

  selectPaymentMethod(method: any) {
    this.selectedPaymentMethod = method;
  }

  toggleAddon(addon: Addon) {
    const index = this.selectedAddons.findIndex(a => a.id === addon.id);
    if (index > -1) {
      this.selectedAddons.splice(index, 1);
    } else {
      this.selectedAddons.push(addon);
    }
    this.calculateTotals();
  }

  isAddonSelected(addon: Addon): boolean {
    return this.selectedAddons.some(a => a.id === addon.id);
  }

  calculateTotals() {
    if (this.selectedPackage) {
      this.totalCredits = this.selectedPackage.monthlyCredits + this.selectedAddons.reduce((sum, a) => sum + a.credits, 0);
      this.totalAmount = this.selectedPackage.priceMonthly + this.selectedAddons.reduce((sum, a) => sum + a.price, 0);
    }
  }

  addNewPaymentMethod() {
    // Trim and clean the input values
    this.newPaymentMethod.cardNumber = this.newPaymentMethod.cardNumber.trim().replace(/\s/g, '');
    this.newPaymentMethod.expiryMonth = this.newPaymentMethod.expiryMonth.trim();
    this.newPaymentMethod.expiryYear = this.newPaymentMethod.expiryYear.trim();
    this.newPaymentMethod.cvv = this.newPaymentMethod.cvv.trim();
    this.newPaymentMethod.cardholderName = this.newPaymentMethod.cardholderName.trim();

    // Validate
    if (!this.newPaymentMethod.cardNumber || !this.newPaymentMethod.expiryMonth || !this.newPaymentMethod.expiryYear || !this.newPaymentMethod.cvv || !this.newPaymentMethod.cardholderName) {
      this.toastService.showError('Please fill all payment fields');
      return;
    }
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
    this.savePaymentMethods();
    this.selectedPaymentMethod = newMethod;
    this.newPaymentMethod = { cardNumber: '', expiryMonth: '', expiryYear: '', cvv: '', cardholderName: '' };
    this.toastService.showSuccess('Payment method added');
  }

  private detectCardBrand(cardNumber: string): string {
    const number = cardNumber.replace(/\s/g, '');
    if (number.startsWith('4')) return 'visa';
    if (number.startsWith('5') || number.startsWith('2')) return 'mastercard';
    if (number.startsWith('3')) return 'amex';
    return 'unknown';
  }

  processPayment() {
    if (!this.selectedPaymentMethod) {
      this.toastService.showError('Please select a payment method');
      return;
    }
    this.currentStep = 4; // Processing
    this.isProcessing = true;

    // Simulate payment
    this.paymentService.processPayment(this.selectedPaymentMethod.id, this.totalAmount, {}).subscribe(result => {
      if (result.success) {
        // Activate subscription
        const subInfo = {
          planName: this.selectedPackage!.name,
          credits: this.totalCredits,
          startDate: new Date().toISOString(),
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
          paymentMethod: this.selectedPaymentMethod.last4
        };
        this.subscriptionService.activatePlan(subInfo);

        // Update user credits
        this.userState.updateCredits(this.totalCredits);

        // Generate invoice
        this.invoiceService.generateInvoice(
          this.selectedPackage!.name,
          this.totalAmount,
          'monthly',
          this.selectedPaymentMethod.last4
        );

        this.isProcessing = false;
        this.currentStep = 5; // Success
        this.toastService.showSuccess('Package purchased successfully!');
      } else {
        this.toastService.showError('Payment failed');
        this.currentStep = 3; // Back to payment
        this.isProcessing = false;
      }
    });
  }

  finishPurchase() {
    this.closeModal();
    this.router.navigate(['/trending-today']);
  }

  closeModal() {
    this.showModal = false;
    this.currentStep = 1;
    this.selectedPackage = null;
    this.selectedAddons = [];
    this.totalCredits = 0;
    this.totalAmount = 0;
    this.purchaseSuccess = false;
  }

  getYears(): number[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 20; i++) {
      years.push(currentYear + i);
    }
    return years;
  }

  get currentDate() {
    return new Date().toLocaleDateString();
  }

  // Legacy methods
  startFree(planId: string) {
    this.pricing.purchasePlan(planId);
    this.showToastMessage('Plan purchased successfully!');
  }

  viewAll() { this.toggleAllPlans(); }

  openInlineCheckout(planId: string) {
    this.checkoutPlan = this.pricing.getPlan(planId) || null;
    this.showInlineCheckout = true;
    this.showAllPlans = false;
    this.showModal = true;
  }

  toggleAllPlans() {
    this.showAllPlans = !this.showAllPlans;
    this.showInlineCheckout = false;
    this.showModal = this.showAllPlans;
  }

  onCheckoutComplete() {
    this.closeModal();
    this.router.navigate(['/trending-today']);
  }

  showToastMessage(msg: string, duration = 3500) {
    this.toastMessage = msg;
    this.showToast = true;
    setTimeout(() => this.showToast = false, duration);
  }

  toastOk() {
    this.showToast = false;
    this.closeModal();
    this.router.navigate(['/trending-today']);
  }
}
