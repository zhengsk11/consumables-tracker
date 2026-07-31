export type ExpiryStatus = 'normal' | 'expiring' | 'expired' | 'no-date'

/** Two expiry modes:
 * - 'fixed': fixed expiry date (e.g. medicine expires 2025-12-31)
 * - 'opened': opened-date countdown (e.g. activated carbon, 10 days after opening)
 */
export type ExpiryMode = 'fixed' | 'opened'

export interface Consumable {
  id: string
  name: string
  category: string
  quantity: number
  minStock: number
  unit: string
  // Fixed date mode
  expiryDate: string | null // YYYY-MM-DD
  // Opened countdown mode
  expiryMode: ExpiryMode
  openedDate: string | null // YYYY-MM-DD when item was opened
  usageDays: number | null // how many days it lasts after opening (e.g. 10)
  location: string
  price: number
  note: string
  createdAt: number
}

export type Theme = 'light' | 'dark' | 'system'
