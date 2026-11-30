import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  private readonly loadingSubject = new BehaviorSubject(false);
  public readonly isLoading$ = this.loadingSubject.asObservable();

  // Запросов может быть несколько одновременно, поэтому считаем активные.
  private activeCount = 0;

  public showLoader(): void {
    this.activeCount++;
    this.loadingSubject.next(true);
  }

  public hideLoader(): void {
    this.activeCount = Math.max(0, this.activeCount - 1);
    this.loadingSubject.next(this.activeCount > 0);
  }
}
