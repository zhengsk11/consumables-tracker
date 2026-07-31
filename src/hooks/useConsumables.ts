import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Consumable } from '../types'
import { generateId, todayDate } from '../utils/helpers'

const STORAGE_KEY = 'consumables-tracker-data-v2'

const DEFAULT_CATEGORIES = ['全部', '日用品', '美妆护肤', '药品', '食品', '办公用品', '其他']

const DAY = 86400000

const DEFAULT_ITEMS: Consumable[] = [
  {
    id: generateId(),
    name: '活性炭滤芯',
    category: '日用品',
    quantity: 1,
    minStock: 1,
    unit: '个',
    expiryMode: 'opened',
    openedDate: new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10),
    usageDays: 10,
    expiryDate: null,
    location: '净水器',
    price: 35,
    note: '开封后 10 天需更换',
    createdAt: Date.now() - 7 * DAY,
  },
  {
    id: generateId(),
    name: '隐形眼镜护理液',
    category: '美妆护肤',
    quantity: 1,
    minStock: 1,
    unit: '瓶',
    expiryMode: 'opened',
    openedDate: new Date(Date.now() - 85 * DAY).toISOString().slice(0, 10),
    usageDays: 90,
    expiryDate: null,
    location: '化妆台',
    price: 45,
    note: '开封后 3 个月内用完',
    createdAt: Date.now() - 85 * DAY,
  },
  {
    id: generateId(),
    name: '防晒霜 SPF50',
    category: '美妆护肤',
    quantity: 1,
    minStock: 1,
    unit: '瓶',
    expiryMode: 'fixed',
    openedDate: null,
    usageDays: null,
    expiryDate: new Date(Date.now() + 15 * DAY).toISOString().slice(0, 10),
    location: '化妆台抽屉',
    price: 128,
    note: '',
    createdAt: Date.now() - 5 * DAY,
  },
  {
    id: generateId(),
    name: '维生素 D3',
    category: '药品',
    quantity: 2,
    minStock: 1,
    unit: '瓶',
    expiryMode: 'fixed',
    openedDate: null,
    usageDays: null,
    expiryDate: new Date(Date.now() - 10 * DAY).toISOString().slice(0, 10),
    location: '药箱',
    price: 65,
    note: '已过期，需购买',
    createdAt: Date.now() - 30 * DAY,
  },
]

interface StoredData {
  items: Consumable[]
  categories: string[]
}

// Migration: handle old data without expiryMode
function migrateItem(item: Partial<Consumable>): Consumable {
  return {
    id: item.id || generateId(),
    name: item.name || '未命名',
    category: item.category || '其他',
    quantity: item.quantity ?? 1,
    minStock: item.minStock ?? 0,
    unit: item.unit || '个',
    expiryMode: item.expiryMode || 'fixed',
    openedDate: item.openedDate || null,
    usageDays: item.usageDays || null,
    expiryDate: item.expiryDate || null,
    location: item.location || '',
    price: item.price || 0,
    note: item.note || '',
    createdAt: item.createdAt || Date.now(),
  }
}

function loadData(): StoredData {
  if (typeof window === 'undefined') {
    return { items: DEFAULT_ITEMS, categories: DEFAULT_CATEGORIES }
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as StoredData
      return {
        items: (parsed.items || []).map(migrateItem),
        categories: parsed.categories?.length ? parsed.categories : DEFAULT_CATEGORIES,
      }
    }
    // Try old key
    const oldSaved = localStorage.getItem('consumables-tracker-data')
    if (oldSaved) {
      const oldParsed = JSON.parse(oldSaved) as StoredData
      return {
        items: (oldParsed.items || []).map(migrateItem),
        categories: oldParsed.categories?.length ? oldParsed.categories : DEFAULT_CATEGORIES,
      }
    }
  } catch {
    // ignore
  }
  return { items: DEFAULT_ITEMS, categories: DEFAULT_CATEGORIES }
}

export function useConsumables() {
  const initial = useMemo(() => loadData(), [])
  const [items, setItems] = useState<Consumable[]>(initial.items)
  const [categories] = useState<string[]>(initial.categories)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, categories }))
    } catch {
      // ignore
    }
  }, [items, categories])

  const addItem = useCallback((item: Omit<Consumable, 'id' | 'createdAt'>) => {
    const newItem: Consumable = { ...item, id: generateId(), createdAt: Date.now() }
    setItems((prev) => [newItem, ...prev])
    return newItem.id
  }, [])

  const updateItem = useCallback((id: string, updates: Partial<Consumable>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)))
  }, [])

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const adjustQuantity = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i,
      ),
    )
  }, [])

  // Mark as opened today (quick action for opened-mode items)
  const markAsOpened = useCallback((id: string, usageDays: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, expiryMode: 'opened', openedDate: todayDate(), usageDays }
          : i,
      ),
    )
  }, [])

  return {
    items,
    categories,
    addItem,
    updateItem,
    deleteItem,
    adjustQuantity,
    markAsOpened,
  }
}
