import { Directive, ElementRef, Renderer2, OnInit } from '@angular/core';

@Directive({
  selector: 'input', // Se aplica a TODOS los inputs de la app automáticamente
  standalone: true
})
export class DisableAutofillDirective implements OnInit {
  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnInit() {
    // Desactiva el autocompletado
    this.renderer.setAttribute(this.el.nativeElement, 'autocomplete', 'off');
    this.renderer.setAttribute(this.el.nativeElement, 'autocorrect', 'off');
    this.renderer.setAttribute(this.el.nativeElement, 'autocapitalize', 'none');
    this.renderer.setAttribute(this.el.nativeElement, 'spellcheck', 'false');
  }
}