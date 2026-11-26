
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  globalError = signal('');
  successMessage = signal('');

  showGlobalError(message: string): void {
    this.globalError.set(message);
  }

  clearGlobalError(): void {
    this.globalError.set('');
  }

  showSuccess(message: string): void {
    this.successMessage.set(message);
  }

  clearSuccess(): void {
    this.successMessage.set('');
  }
}
