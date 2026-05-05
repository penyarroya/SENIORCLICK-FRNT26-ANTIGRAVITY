import { Component, input, output, ViewChild, ElementRef, Inject, PLATFORM_ID, AfterViewInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-lesson-content',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lesson-content.component.html',
  styleUrls: ['./lesson-content.component.scss']
})
export class LessonContentComponent implements AfterViewInit {
  content = input.required<string>();
  scrollProgress = output<number>();
  
  isBrowser: boolean;
  safeContent: SafeHtml = '';
  
  @ViewChild('scrollContainer') scrollContainer!: ElementRef<HTMLElement>;
  
  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private sanitizer: DomSanitizer
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }
  
  ngAfterViewInit(): void {
    if (this.isBrowser && this.content()) {
      this.safeContent = this.sanitizer.bypassSecurityTrustHtml(this.content());
      this.setupScrollListener();
    }
  }
  
  private setupScrollListener(): void {
    if (!this.isBrowser || !this.scrollContainer) return;
    
    const element = this.scrollContainer.nativeElement;
    element.addEventListener('scroll', () => {
      const scrollTop = element.scrollTop;
      const scrollHeight = element.scrollHeight;
      const clientHeight = element.clientHeight;
      const maxScroll = scrollHeight - clientHeight;
      let progress = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
      progress = Math.min(100, Math.max(0, Math.round(progress)));
      this.scrollProgress.emit(progress);
    });
  }
  
  restoreScrollPosition(progress: number): void {
    if (!this.isBrowser || !this.scrollContainer || progress <= 0 || progress >= 100) return;
    
    const element = this.scrollContainer.nativeElement;
    const scrollHeight = element.scrollHeight;
    const clientHeight = element.clientHeight;
    const maxScroll = scrollHeight - clientHeight;
    if (maxScroll > 0) {
      element.scrollTop = (progress / 100) * maxScroll;
    }
  }
}