import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const currencyPrefix: Record<string, string> = { BDT: 'BDT', USD: '$', EUR: '€', GBP: '£', INR: '₹' }

/** Formats an amount in the item's own currency: BDT reads "BDT 12,500", USD "$1,250". */
export function formatCurrency(amount: number, currency = 'USD'): string {
  const code = (currency || 'USD').toUpperCase()
  const value = Number.isFinite(Number(amount)) ? Number(amount) : 0
  const hasFraction = Math.abs(value % 1) > 0.004
  const num = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value)
  const prefix = currencyPrefix[code] ?? code
  return prefix.length === 1 ? `${prefix}${num}` : `${prefix} ${num}`
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.substring(0, length) + '...' : str
}
