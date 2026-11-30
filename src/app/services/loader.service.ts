import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoaderService {

  private readonly loadingSubject = new BehaviorSubject(false);
  readonly isLoading$ = this.loadingSubject.asObservable();

  private activeCount = 0;

  showLoader(): void {
    this.activeCount++;
    this.loadingSubject.next(true);
  }

  hideLoader(): void {
    this.activeCount = Math.max(0, this.activeCount - 1);
    this.loadingSubject.next(this.activeCount > 0);
  }

}
