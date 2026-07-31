import type { Consumable, ExpiryStatus } from '../types'

const EXPIRING_SOON_DAYS = 3

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** Calculate the effective expiry date based on mode */
export function getEffectiveExpiryDate(item: Consumable): string | null {
  if (item.expiryMode === 'opened') {
    if (!item.openedDate || !item.usageDays) return null
    const opened = new Date(item.openedDate)
    if (isNaN(opened.getTime())) return null
    opened.setDate(opened.getDate() + item.usageDays)
    return opened.toISOString().slice(0, 10)
  }
  return item.expiryDate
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

/** Get expiry status for a consumable (works with both modes) */
export function getExpiryStatus(item: Consumable): ExpiryStatus {
  const effectiveDate = getEffectiveExpiryDate(item)
  if (!effectiveDate) return 'no-date'
  const days = daysUntilExpiry(effectiveDate)
  if (days === null) return 'no-date'
  if (days < 0) return 'expired'
  if (days <= EXPIRING_SOON_DAYS) return 'expiring'
  return 'normal'
}

/** Legacy overload: also accept a date string directly */
export function getStatusFromExpiryDate(expiryDate: string | null): ExpiryStatus {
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

/** Format expiry for display with remaining days */
export function formatExpiry(item: Consumable): {
  date: string
  remaining: string | null
  countdownText: string | null
} {
  const effectiveDate = getEffectiveExpiryDate(item)
  if (!effectiveDate) return { date: '无', remaining: null, countdownText: null }

  const days = daysUntilExpiry(effectiveDate)
  if (days === null) return { date: effectiveDate, remaining: null, countdownText: null }

  let remaining: string
  if (days < 0) remaining = `已过期 ${Math.abs(days)} 天`
  else if (days === 0) remaining = '今天到期'
  else remaining = `还剩 ${days} 天`

  // Countdown text for opened mode
  let countdownText: string | null = null
  if (item.expiryMode === 'opened' && item.openedDate && item.usageDays) {
    const totalDays = item.usageDays
    const usedDays = totalDays - days
    countdownText = `开封第 ${Math.max(0, usedDays)} / ${totalDays} 天`
  }

  return { date: effectiveDate, remaining, countdownText }
}

/** Get progress percentage for opened-mode countdown (0-100) */
export function getOpenedProgress(item: Consumable): number | null {
  if (item.expiryMode !== 'opened' || !item.openedDate || !item.usageDays) return null
  const effectiveDate = getEffectiveExpiryDate(item)
  if (!effectiveDate) return null
  const days = daysUntilExpiry(effectiveDate)
  if (days === null) return null
  const totalDays = item.usageDays
  const usedDays = totalDays - days
  const progress = Math.min(100, Math.max(0, (usedDays / totalDays) * 100))
  return Math.round(progress)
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

/** Add days to a date string */
export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}
