import { useEffect, useState } from 'react'
import type { Consumable } from '../types'
import { addMonths, todayDate } from '../utils/helpers'
import { Dialog } from './Dialog'

interface ConsumableFormProps {
  open: boolean
  onClose: () => void
  onSave: (item: Omit<Consumable, 'id' | 'createdAt'>) => void
  initialItem: Consumable | null
  categories: string[]
}

const UNITS = ['个', '瓶', '盒', '包', '袋', '箱', '支', '罐', '卷', '份']

export function ConsumableForm({
  open,
  onClose,
  onSave,
  initialItem,
  categories,
}: ConsumableFormProps) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('日用品')
  const [quantity, setQuantity] = useState(1)
  const [minStock, setMinStock] = useState(1)
  const [unit, setUnit] = useState('个')
  const [expiryDate, setExpiryDate] = useState('')
  const [hasExpiry, setHasExpiry] = useState(true)
  const [location, setLocation] = useState('')
  const [price, setPrice] = useState(0)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!open) return
    if (initialItem) {
      setName(initialItem.name)
      setCategory(initialItem.category)
      setQuantity(initialItem.quantity)
      setMinStock(initialItem.minStock)
      setUnit(initialItem.unit)
      setExpiryDate(initialItem.expiryDate || '')
      setHasExpiry(!!initialItem.expiryDate)
      setLocation(initialItem.location)
      setPrice(initialItem.price)
      setNote(initialItem.note)
    } else {
      setName('')
      setCategory('日用品')
      setQuantity(1)
      setMinStock(1)
      setUnit('个')
      setExpiryDate(addMonths(todayDate(), 12))
      setHasExpiry(true)
      setLocation('')
      setPrice(0)
      setNote('')
    }
  }, [open, initialItem])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      name: name.trim() || '未命名耗材',
      category: category,
      quantity: Number(quantity) || 0,
      minStock: Number(minStock) || 0,
      unit: unit.trim() || '个',
      expiryDate: hasExpiry ? expiryDate || null : null,
      location: location.trim(),
      price: Number(price) || 0,
      note: note.trim(),
    })
  }

  return (
    <Dialog open={open} onClose={onClose} title={initialItem ? '编辑耗材' : '添加耗材'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name & Category */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如：防晒霜 SPF50"
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">分类</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none dark:bg-surface"
            >
              {categories.filter((c) => c !== '全部').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quantity, MinStock, Unit */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">数量</label>
            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">最低库存</label>
            <input
              type="number"
              min={0}
              value={minStock}
              onChange={(e) => setMinStock(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">单位</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none dark:bg-surface"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Expiry date */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-text-secondary">使用期限</label>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs text-text-muted">
              <input
                type="checkbox"
                checked={hasExpiry}
                onChange={(e) => setHasExpiry(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-border text-primary focus:ring-primary"
              />
              有保质期
            </label>
          </div>
          {hasExpiry ? (
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
            />
          ) : (
            <div className="flex h-11 items-center rounded-xl border border-border bg-cream-dark px-3 text-sm text-text-muted dark:bg-surface">
              无固定期限
            </div>
          )}
        </div>

        {/* Location & Price */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">存放位置</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="如：化妆台抽屉"
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">单价（元）</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
            />
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-text-secondary">备注（可选）</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="如：开封后 12 个月内用完"
            rows={2}
            className="w-full rounded-xl border border-border bg-cream-dark px-3 py-2 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-xl border border-border bg-surface text-sm font-semibold text-text transition-colors hover:bg-cream-dark dark:bg-surface dark:hover:bg-surface-elevated"
          >
            取消
          </button>
          <button
            type="submit"
            className="h-11 flex-1 rounded-xl bg-primary px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo active:scale-95"
          >
            保存
          </button>
        </div>
      </form>
    </Dialog>
  )
}
