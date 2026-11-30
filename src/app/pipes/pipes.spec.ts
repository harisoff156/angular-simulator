import { describe, expect, it } from 'vitest';
import { PhonePipe } from './phone.pipe';
import { PluralPipe } from './plural.pipe';

describe('PluralPipe', () => {
  const pipe = new PluralPipe();
  const plural = (value: number | string) =>
    pipe.transform(value, 'элемент', 'элемента', 'элементов');

  it('picks the right form for numbers', () => {
    expect(plural(0)).toBe('элементов');
    expect(plural(1)).toBe('элемент');
    expect(plural(2)).toBe('элемента');
    expect(plural(4)).toBe('элемента');
    expect(plural(5)).toBe('элементов');
    expect(plural(11)).toBe('элементов');
    expect(plural(14)).toBe('элементов');
    expect(plural(21)).toBe('элемент');
    expect(plural(102)).toBe('элемента');
  });

  it('works with strings', () => {
    expect(plural('21')).toBe('элемент');
    expect(plural('3')).toBe('элемента');
    expect(plural('abc')).toBe('элементов');
  });
});

describe('PhonePipe', () => {
  const pipe = new PhonePipe();
  const phone = '+38 (099) 111-22.33';

  it('formats every mode', () => {
    expect(pipe.transform(phone, 'compact')).toBe('+380991112233');
    expect(pipe.transform(phone, 'international')).toBe('+38 099 111 22 33');
    expect(pipe.transform(phone, 'national')).toBe('099 111 22 33');
    expect(pipe.transform(phone, 'masked')).toBe('+38 099 *** ** 33');
  });

  it('handles api phones with extension', () => {
    expect(pipe.transform('1-770-736-8031 x56442', 'international')).toBe('+1 770 736 80 31');
    expect(pipe.transform('493-170-9623 x156', 'international')).toBe('493 170 96 23');
  });

  it('returns empty string for empty values', () => {
    expect(pipe.transform('', 'compact')).toBe('');
    expect(pipe.transform(null)).toBe('');
  });
});
