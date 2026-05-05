import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProgressUpdateService {
  private progressUpdated = new Subject<{ pageId: number, newPercentage: number }>();
  progressUpdated$ = this.progressUpdated.asObservable();

  notify(pageId: number, newPercentage: number) {
    this.progressUpdated.next({ pageId, newPercentage });
  }
}