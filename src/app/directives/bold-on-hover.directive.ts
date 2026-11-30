import { Directive, HostBinding, HostListener } from '@angular/core';

// Делает текст элемента жирным при наведении мыши.
// Использование: <button appBoldOnHover>...</button>
@Directive({ selector: '[appBoldOnHover]' })
export class BoldOnHoverDirective {
  // null — Angular убирает inline-стиль, и элемент возвращается к обычному виду
  @HostBinding('style.font-weight') protected fontWeight: string | null = null;

  @HostListener('mouseenter')
  protected onMouseEnter(): void {
    this.fontWeight = 'bold';
  }

  @HostListener('mouseleave')
  protected onMouseLeave(): void {
    this.fontWeight = null;
  }
}
