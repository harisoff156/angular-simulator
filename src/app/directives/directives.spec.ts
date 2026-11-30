import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BoldOnHoverDirective } from './bold-on-hover.directive';
import { GradientBorderDirective } from './gradient-border.directive';

@Component({
  imports: [BoldOnHoverDirective, GradientBorderDirective],
  template: `
    <button appBoldOnHover>Bold</button>
    <div appGradientBorder>Default</div>
    <div appGradientBorder [GradientConfiguration]="config">Custom</div>
  `,
})
class HostComponent {

  config = { delay: 300, colors: ['red', 'blue'], thickness: '4px' };

}

describe('Directives', () => {
  let element: HTMLElement;
  let fixture: ReturnType<typeof TestBed.createComponent<HostComponent>>;

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  afterEach(() => vi.useRealTimers());

  it('BoldOnHover toggles font-weight', () => {
    const button = element.querySelector('button')!;

    button.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();
    expect(button.style.fontWeight).toBe('bold');

    button.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();
    expect(button.style.fontWeight).toBe('');
  });

  it('GradientBorder waits 1 second by default and resets on leave', () => {
    const box = element.querySelectorAll('div')[0];

    box.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(999);
    expect(box.classList.contains('gradient-border-active')).toBe(false);

    vi.advanceTimersByTime(1);
    expect(box.classList.contains('gradient-border-active')).toBe(true);
    expect(box.style.backgroundImage).toContain('linear-gradient');

    box.dispatchEvent(new Event('mouseleave'));
    expect(box.classList.contains('gradient-border-active')).toBe(false);
    expect(box.getAttribute('style') ?? '').not.toContain('background');
  });

  it('GradientBorder cancels the timer on leave', () => {
    const box = element.querySelectorAll('div')[0];

    box.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(500);
    box.dispatchEvent(new Event('mouseleave'));
    vi.advanceTimersByTime(2000);

    expect(box.classList.contains('gradient-border-active')).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('GradientBorder uses GradientConfiguration', () => {
    const box = element.querySelectorAll('div')[1];

    box.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(300);

    expect(box.classList.contains('gradient-border-active')).toBe(true);
    expect(box.style.border).toContain('4px');
    expect(box.style.backgroundImage).toContain('red, blue');
  });
});
