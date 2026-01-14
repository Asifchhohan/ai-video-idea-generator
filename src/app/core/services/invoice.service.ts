import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Invoice {
  id: string;
  number: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  packageName: string;
  billingCycle: string;
  paymentMethod: string;
}

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private invoicesSubject = new BehaviorSubject<Invoice[]>([]);
  public invoices$: Observable<Invoice[]> = this.invoicesSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      this.loadInvoices();
    }
  }

  private loadInvoices() {
    const stored = localStorage.getItem('invoices');
    if (stored) {
      this.invoicesSubject.next(JSON.parse(stored));
    }
  }

  private saveInvoices() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('invoices', JSON.stringify(this.invoicesSubject.value));
    }
  }

  getInvoices(): Invoice[] {
    return this.invoicesSubject.value;
  }

  addInvoice(invoice: Invoice) {
    const current = this.invoicesSubject.value;
    this.invoicesSubject.next([...current, invoice]);
    this.saveInvoices();
  }

  generateInvoice(packageName: string, amount: number, billingCycle: string, paymentMethod: string): Invoice {
    const invoice: Invoice = {
      id: 'inv_' + Date.now(),
      number: 'INV-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      amount,
      status: 'paid',
      packageName,
      billingCycle,
      paymentMethod
    };
    this.addInvoice(invoice);
    return invoice;
  }
}