import {
  Directive,
  ElementRef,
  OnInit,
  inject,
  PLATFORM_ID,
  NgZone
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[appAutoFocus]',
  standalone: true
})
export class AutoFocusDirective implements OnInit {
  private readonly el = inject(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Usamos NgZone para asegurar que se ejecute después de que Angular termine
      this.ngZone.runOutsideAngular(() => {
        setTimeout(() => {
          this.ngZone.run(() => {
            const input = this.el.nativeElement;
            if (input && typeof input.focus === 'function') {
              try {
                input.focus();
                // Para Material inputs, seleccionamos el texto si está vacío
                if (input.value === '' && typeof input.select === 'function') {
                  input.select();
                }
              } catch (error) {
                console.warn('AutoFocus directive: Could not focus element', error);
              }
            }
          });
        }, 300);
      });
    }
  }
}