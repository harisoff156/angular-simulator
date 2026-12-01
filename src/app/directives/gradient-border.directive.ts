import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnDestroy,
  Renderer2,
  RendererStyleFlags2,
} from '@angular/core';

export interface GradientSettings {
  delay?: number;
  colors?: string[];
  thickness?: string;
}

// Через delay мс после наведения добавляет анимированный градиентный бордер.
// Использование: <input appGradientBorder [GradientConfiguration]="{ delay: 500, thickness: '3px' }" />
@Directive({ selector: '[appGradientBorder]' })
export class GradientBorderDirective implements OnDestroy {
  @Input() GradientConfiguration?: GradientSettings;

  private readonly defaultDelay = 1000;
  private readonly defaultColors = ['#d9a46d', '#aa5151', '#3b8f8c', '#7a6bd6'];
  private readonly defaultThickness = '2px';

  private timerId: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly element: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2,
  ) {}

  @HostListener('mouseenter')
  protected onMouseEnter(): void {
    // Если таймер уже идёт, не запускаем второй
    this.clearTimer();

    const delay = this.GradientConfiguration?.delay ?? this.defaultDelay;
    this.timerId = setTimeout(() => {
      this.timerId = null;
      this.showBorder();
    }, delay);
  }

  @HostListener('mouseleave')
  protected onMouseLeave(): void {
    this.clearTimer();
    this.hideBorder();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private showBorder(): void {
    const colors = this.GradientConfiguration?.colors?.length
      ? this.GradientConfiguration.colors
      : this.defaultColors;
    const thickness = this.GradientConfiguration?.thickness ?? this.defaultThickness;
    const fill = 'linear-gradient(var(--p-content-background), var(--p-content-background))';
    const border = `linear-gradient(90deg, ${colors.join(', ')})`;

    // Прозрачная рамка + два фона: сплошной внутри (padding-box) и градиент под рамкой (border-box)
    this.setStyle('border', `${thickness} solid transparent`);
    this.setStyle('background-image', `${fill}, ${border}`);
    this.setStyle('background-origin', 'padding-box, border-box');
    this.setStyle('background-clip', 'padding-box, border-box');
    this.setStyle('background-size', '100% 100%, 300% 100%');

    // Анимация описана в src/styles.scss
    this.renderer.addClass(this.element.nativeElement, 'gradient-border-active');
  }

  private hideBorder(): void {
    const properties = [
      'border',
      'background-image',
      'background-origin',
      'background-clip',
      'background-size',
    ];

    for (const property of properties) {
      this.renderer.removeStyle(
        this.element.nativeElement,
        property,
        RendererStyleFlags2.DashCase,
      );
    }

    this.renderer.removeClass(this.element.nativeElement, 'gradient-border-active');
  }

  private setStyle(property: string, value: string): void {
    this.renderer.setStyle(this.element.nativeElement, property, value, RendererStyleFlags2.DashCase);
  }
}
