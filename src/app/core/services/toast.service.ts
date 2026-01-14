import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  constructor() { }

  showSuccess(message: string, duration: number = 1000) {
    this.showToast(message, '#10b981', duration);
  }

  showError(message: string, duration: number = 1000) {
    this.showToast(message, '#ef4444', duration);
  }

  showWarning(message: string, duration: number = 1000) {
    this.showToast(message, '#f59e0b', duration);
  }

  showInfo(message: string, duration: number = 1000) {
    this.showToast(message, '#3b82f6', duration);
  }

  private showToast(message: string, backgroundColor: string = '#10b981', duration: number = 5000) {
    // Create toast element
    const toast = document.createElement('div');
    toast.innerHTML = `
      <div style="
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        font-family: Arial, sans-serif;
        max-width: 400px;
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideIn 0.3s ease-out;
      ">
        <span>${message}</span>
        <button onclick="this.parentElement.parentElement.remove()" style="
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          font-size: 18px;
          opacity: 0.8;
          transition: opacity 0.2s;
        " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.8'">×</button>
      </div>
      <style>
        @keyframes slideIn {
          from {
            transform: translateX(-100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(-100%);
            opacity: 0;
          }
        }
      </style>
    `;

    document.body.appendChild(toast);

    // Auto remove after specified duration
    setTimeout(() => {
      if (toast.parentElement) {
        // Add fade out animation
        const toastDiv = toast.querySelector('div');
        if (toastDiv) {
          toastDiv.style.animation = 'slideOut 0.3s ease-in';
          toastDiv.style.animationFillMode = 'forwards';
          setTimeout(() => {
            toast.remove();
          }, 300);
        } else {
          toast.remove();
        }
      }
    }, duration);
  }
}