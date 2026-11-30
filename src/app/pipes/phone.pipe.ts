import { Pipe, PipeTransform } from '@angular/core';

export type PhoneMode = 'compact' | 'international' | 'national' | 'masked';

@Pipe({ name: 'phone' })
export class PhonePipe implements PipeTransform {

  private readonly nationalLength = 10;
  private readonly groupSizes = [3, 3, 2, 2];

  transform(value: string | number | null | undefined, mode: PhoneMode = 'international'): string {
    if (value === null || value === undefined) {
      return '';
    }

    const mainPart = String(value).split(/x|ext/i)[0];
    const digits = mainPart.replace(/\D/g, '');

    if (!digits) {
      return '';
    }

    const nationalPart = digits.slice(-this.nationalLength);
    const countryCode = digits.slice(0, digits.length - nationalPart.length);
    const groups = this.makeGroups(nationalPart);
    const countryPrefix = countryCode ? `+${ countryCode } ` : '';

    switch (mode) {
      case 'compact':
        return `+${ digits }`;
      case 'national':
        return groups.join(' ');
      case 'masked':
        return countryPrefix + this.maskGroups(groups).join(' ');
      default:
        return countryPrefix + groups.join(' ');
    }
  }

  private makeGroups(digits: string): string[] {
    const groups: string[] = [];
    let start = 0;

    for (const size of this.groupSizes) {
      if (start >= digits.length) {
        break;
      }

      groups.push(digits.slice(start, start + size));
      start += size;
    }

    return groups;
  }

  private maskGroups(groups: string[]): string[] {
    return groups.map((group, index) =>
      index === 0 || index === groups.length - 1 ? group : '*'.repeat(group.length),
    );
  }

}
