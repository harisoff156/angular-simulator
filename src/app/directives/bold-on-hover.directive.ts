import { Directive, HostBinding, HostListener } from '@angular/core';

@Directive({ selector: '[appBoldOnHover]' })
export class BoldOnHoverDirective {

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
