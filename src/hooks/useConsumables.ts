import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Consumable } from '../types'
import { generateId } from '../utils/helpers'

const STORAGE_KEY = 'consumables-tracker-data'

const DEFAULT_CATEGORIES = ['全部', '日用品', '美妆护肤', '药品', '食品', '办公用品', '其他']

const DEFAULT_ITEMS: Consumable[] = [
  {
    id: generateId(),
    name: '防晒霜 SPF50',
    category: '美妆护肤',
    quantity: 1,
    minStock: 1,
    unit: '瓶',
    expiryDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
    location: '化妆台抽屉',
    price: 128,
    note: '开封后 12 个月内用完',
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: generateId(),
    name: '医用口罩',
    category: '日用品',
    quantity: 3,
    minStock: 5,
    unit: '盒',
    expiryDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
    location: '玄关柜',
    price: 25,
    note: '',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: generateId(),
    name: '维生素 D3',
    category: '药品',
    quantity: 2,
    minStock: 1,
    unit: '瓶',
    expiryDate: new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10),
    location: '药箱',
    price: 65,
    note: '已过期，需购买',
    createdAt: Date.now() - 86400000 * 30,
  },
]

interface StoredData {
  items: Consumable[]
  categories: string[]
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
        items: parsed.items || [],
        categories: parsed.categories?.length ? parsed.categories : DEFAULT_CATEGORIES,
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

  return {
    items,
    categories,
    addItem,
    updateItem,
    deleteItem,
    adjustQuantity,
  }
}
