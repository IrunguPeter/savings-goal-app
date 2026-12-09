import type { Currency, CurrencyCode } from '../types';
import { CURRENCIES } from '../types';

export function getCurrency(code: CurrencyCode): Currency {
  return CURRENCIES[code] || CURRENCIES.USD;
}

export function formatCurrency(amount: number, currencyCode: CurrencyCode, options?: {
  showSymbol?: boolean;
  showCode?: boolean;
  compact?: boolean;
  signed?: boolean;
}): string {
  const currency = getCurrency(currencyCode);
  const { showSymbol = true, showCode = false, compact = false, signed = false } = options || {};

  const formatter = new Intl.NumberFormat(currency.locale, {
    style: 'currency',
    currency: currency.code,
    minimumFractionDigits: compact ? 0 : currency.decimalDigits,
    maximumFractionDigits: compact ? 0 : currency.decimalDigits,
    notation: compact ? 'compact' : 'standard',
    compactDisplay: compact ? 'short' : undefined,
  });

  let formatted = formatter.format(Math.abs(amount));

  if (!showSymbol && !showCode) {
    formatted = formatted.replace(/[$€£¥₹₦KShRCHF]/g, '').trim();
  }

  if (showCode && !showSymbol) {
    formatted = `${formatted} ${currency.code}`;
  }

  if (signed && amount !== 0) {
    formatted = `${amount > 0 ? '+' : '-'}${formatted}`;
  }

  return formatted;
}

export function parseCurrency(value: string, _currencyCode: CurrencyCode): number {
  const cleaned = value.replace(/[^0-9.,-]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

export function formatCurrencyInput(value: number, currencyCode: CurrencyCode): string {
  const currency = getCurrency(currencyCode);
  if (currency.decimalDigits === 0) {
    return Math.round(value).toLocaleString(currency.locale);
  }
  return value.toLocaleString(currency.locale, {
    minimumFractionDigits: currency.decimalDigits,
    maximumFractionDigits: currency.decimalDigits,
  });
}

export function getCurrencySymbol(_currencyCode: CurrencyCode): string {
  return getCurrency(_currencyCode).symbol;
}

export function getCurrencyName(_currencyCode: CurrencyCode): string {
  return getCurrency(_currencyCode).name;
}