import { useEffect, useState } from 'react'
import type { Consumable, ExpiryMode } from '../types'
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
  const [expiryMode, setExpiryMode] = useState<ExpiryMode>('opened')
  const [expiryDate, setExpiryDate] = useState('')
  const [hasExpiry, setHasExpiry] = useState(true)
  const [openedDate, setOpenedDate] = useState(todayDate())
  const [usageDays, setUsageDays] = useState(10)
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
      setExpiryMode(initialItem.expiryMode || 'fixed')
      setExpiryDate(initialItem.expiryDate || '')
      setHasExpiry(!!initialItem.expiryDate || initialItem.expiryMode === 'opened')
      setOpenedDate(initialItem.openedDate || todayDate())
      setUsageDays(initialItem.usageDays || 10)
      setLocation(initialItem.location)
      setPrice(initialItem.price)
      setNote(initialItem.note)
    } else {
      setName('')
      setCategory('日用品')
      setQuantity(1)
      setMinStock(1)
      setUnit('个')
      setExpiryMode('opened')
      setExpiryDate(addMonths(todayDate(), 12))
      setHasExpiry(true)
      setOpenedDate(todayDate())
      setUsageDays(10)
      setLocation('')
      setPrice(0)
      setNote('')
    }
  }, [open, initialItem])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      name: name.trim() || '未命名耗材',
      category,
      quantity: Number(quantity) || 0,
      minStock: Number(minStock) || 0,
      unit: unit.trim() || '个',
      expiryMode: hasExpiry ? expiryMode : 'fixed',
      expiryDate: hasExpiry && expiryMode === 'fixed' ? expiryDate || null : null,
      openedDate: hasExpiry && expiryMode === 'opened' ? openedDate : null,
      usageDays: hasExpiry && expiryMode === 'opened' ? Number(usageDays) || null : null,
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
              placeholder="如：活性炭滤芯"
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

        {/* Expiry mode toggle */}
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
              有期限
            </label>
          </div>

          {hasExpiry && (
            <>
              {/* Mode switch */}
              <div className="mb-3 flex gap-1 rounded-xl bg-cream-dark p-1 dark:bg-surface">
                <button
                  type="button"
                  onClick={() => setExpiryMode('opened')}
                  className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
                    expiryMode === 'opened'
                      ? 'bg-surface text-primary shadow-sm dark:bg-surface-elevated'
                      : 'text-text-muted'
                  }`}
                >
                  🔥 开封倒计时
                </button>
                <button
                  type="button"
                  onClick={() => setExpiryMode('fixed')}
                  className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
                    expiryMode === 'fixed'
                      ? 'bg-surface text-primary shadow-sm dark:bg-surface-elevated'
                      : 'text-text-muted'
                  }`}
                >
                  📅 固定日期
                </button>
              </div>

              {/* Opened countdown mode */}
              {expiryMode === 'opened' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-text-secondary">开封日期</label>
                    <input
                      type="date"
                      value={openedDate}
                      onChange={(e) => setOpenedDate(e.target.value)}
                      className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-text-secondary">使用天数</label>
                    <div className="relative">
                      <input
                        type="number"
                        min={1}
                        value={usageDays}
                        onChange={(e) => setUsageDays(Number(e.target.value))}
                        className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 pr-8 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">天</span>
                    </div>
                  </div>
                  {/* Quick presets */}
                  <div className="col-span-2 flex flex-wrap gap-1.5">
                    {[7, 10, 14, 30, 60, 90, 180].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setUsageDays(d)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          usageDays === d
                            ? 'bg-primary text-white'
                            : 'bg-cream-dark text-text-muted hover:text-primary dark:bg-surface'
                        }`}
                      >
                        {d}天
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Fixed date mode */}
              {expiryMode === 'fixed' && (
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-cream-dark px-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface"
                />
              )}
            </>
          )}

          {!hasExpiry && (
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
              placeholder="如：净水器、冰箱"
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
            placeholder="如：开封后 10 天需更换"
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
