export type ExpiryStatus = 'normal' | 'expiring' | 'expired' | 'no-date'

export interface Consumable {
  id: string
  name: string
  category: string
  quantity: number
  minStock: number
  unit: string
  expiryDate: string | null // YYYY-MM-DD
  location: string
  price: number
  note: string
  createdAt: number
}

export type Theme = 'light' | 'dark' | 'system'
