import { Pipe, PipeTransform } from '@angular/core';

// Подбирает форму слова по числу: 1 пользователь, 2 пользователя, 5 пользователей.
// Использование: {{ count | plural: 'пользователь' : 'пользователя' : 'пользователей' }}
@Pipe({ name: 'plural' })
export class PluralPipe implements PipeTransform {
  transform(value: number | string, one: string, few: string, many: string): string {
    const count = Math.abs(Math.trunc(Number(value)));

    // Если вместо числа пришёл мусор, используем «множественную» форму
    if (Number.isNaN(count)) {
      return many;
    }

    const lastTwoDigits = count % 100;
    const lastDigit = count % 10;

    // 11, 12, 13, 14 — всегда третья форма (11 пользователей)
    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
      return many;
    }

    if (lastDigit === 1) {
      return one;
    }

    if (lastDigit >= 2 && lastDigit <= 4) {
      return few;
    }

    return many;
  }
}
