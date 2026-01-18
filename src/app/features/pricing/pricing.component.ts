import { Component, OnInit, HostListener, Inject, PLATFORM_ID, ViewChild } from '@angular/core';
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
  @ViewChild('userForm') userForm: any;
  @ViewChild('mobileUserForm') mobileUserForm: any;
  get plans() { return this.pricing.getPlans(); }
  get addons() { return this.pricing.getAddons(); }
  showInlineCheckout = false;
  showAllPlans = false;
  showModal = false;
  showBoostCheckoutModal = false;
  checkoutPlan: Plan | null = null;

  // Purchase flow
  currentStep = 1; // 1: package, 2: user info, 3: payment, 4: processing, 5: success
  currentPlan = 'free'; // Default for new users
  selectedPackage: Plan | null = null;
  selectedAddons: Addon[] = [];
  totalCredits = 0;
  totalAmount = 0;
  selectedChannelsMap: { [key: string]: number } = { boost: 1, max: 1 };
  channelOptions = [
    { count: 1, boostPrice: 17, maxPrice: 39 },
    { count: 2, boostPrice: 29, maxPrice: 59 },
    { count: 3, boostPrice: 39, maxPrice: 79 }
  ];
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
    this.loadSelectedChannelsMap();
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

  private loadSelectedChannelsMap() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('selectedChannelsMap');
      if (stored) {
        this.selectedChannelsMap = JSON.parse(stored);
      }
    }
  }

  private saveSelectedChannelsMap() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('selectedChannelsMap', JSON.stringify(this.selectedChannelsMap));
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

  selectPlan(plan: Plan) {
    if (plan.id !== this.currentPlan) {
      this.selectedPackage = plan;
      this.calculateTotals();
      this.currentStep = 2;
    }
  }

  getPlanPrice(planId: 'boost' | 'max'): number {
    const channel = this.channelOptions.find(c => c.count === this.selectedChannelsMap[planId]);
    if (!channel) return 0;
    return planId === 'boost' ? channel.boostPrice : channel.maxPrice;
  }

  selectChannel(planId: string, count: number) {
    this.selectedChannelsMap[planId] = count;
    this.saveSelectedChannelsMap();
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  submitUserInfo() {
    const form = this.isMobile ? this.mobileUserForm : this.userForm;
    if (form && form.invalid) {
      // Mark all controls as touched to show errors
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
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
      this.totalCredits = this.selectedPackage.monthlyCredits;
      if (this.selectedPackage.id === 'free') {
        this.totalAmount = 0;
      } else {
        this.totalAmount = this.getPlanPrice(this.selectedPackage.id as 'boost' | 'max') * 12;
      }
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
    this.paymentService.processPayment(this.selectedPaymentMethod.id, this.totalAmount, {
      plan: this.selectedPackage!.id,
      channels: this.selectedChannelsMap[this.selectedPackage!.id],
      price: this.getPlanPrice(this.selectedPackage!.id as 'boost' | 'max')
    }).subscribe(result => {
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
    if (this.selectedPackage) {
      this.currentPlan = this.selectedPackage.id;
    }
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

  closeBoostCheckoutModal(): void {
    this.showBoostCheckoutModal = false;
  }

  onBoostPaymentSuccess(payloadData: any): void {
    console.log('Boost payment successful:', payloadData);
    this.showToastMessage('Boost plan purchased successfully!');
    setTimeout(() => {
      this.closeBoostCheckoutModal();
      this.router.navigate(['/trending-today']);
    }, 1500);
  }
}
