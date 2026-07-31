import type { Consumable, ExpiryStatus } from '../types'

const EXPIRING_SOON_DAYS = 30

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** Calculate days until expiry (negative = already expired) */
export function daysUntilExpiry(expiryDate: string | null): number | null {
  if (!expiryDate) return null
  const expiry = new Date(expiryDate)
  if (isNaN(expiry.getTime())) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  expiry.setHours(0, 0, 0, 0)
  const diff = expiry.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

/** Get expiry status for a consumable */
export function getExpiryStatus(expiryDate: string | null): ExpiryStatus {
  if (!expiryDate) return 'no-date'
  const days = daysUntilExpiry(expiryDate)
  if (days === null) return 'no-date'
  if (days < 0) return 'expired'
  if (days <= EXPIRING_SOON_DAYS) return 'expiring'
  return 'normal'
}

/** Get status display info */
export function getStatusInfo(status: ExpiryStatus): {
  label: string
  color: string
  bg: string
  text: string
} {
  switch (status) {
    case 'expired':
      return { label: '已过期', color: 'coral', bg: 'bg-coral-soft', text: 'text-coral-dark' }
    case 'expiring':
      return { label: '临期', color: 'amber', bg: 'bg-amber-soft', text: 'text-amber' }
    case 'normal':
      return { label: '正常', color: 'emerald', bg: 'bg-emerald-soft', text: 'text-emerald-dark' }
    case 'no-date':
      return { label: '无期限', color: 'muted', bg: 'bg-cream-dark', text: 'text-text-muted' }
  }
}

/** Format expiry date for display with remaining days */
export function formatExpiry(expiryDate: string | null): { date: string; remaining: string | null } {
  if (!expiryDate) return { date: '无', remaining: null }
  const days = daysUntilExpiry(expiryDate)
  if (days === null) return { date: expiryDate, remaining: null }
  let remaining: string
  if (days < 0) remaining = `已过期 ${Math.abs(days)} 天`
  else if (days === 0) remaining = '今天到期'
  else remaining = `还剩 ${days} 天`
  return { date: expiryDate, remaining }
}

/** Check if stock is low */
export function isLowStock(item: Consumable): boolean {
  return item.quantity <= item.minStock
}

/** Calculate total cost of all items */
export function getTotalCost(items: Consumable[]): number {
  return Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100
}

/** Format date for input default */
export function todayDate(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Add months to a date string */
export function addMonths(dateStr: string, months: number): string {
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}
