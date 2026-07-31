import {
  AlertTriangle,
  CalendarClock,
  Monitor,
  Moon,
  Package,
  Plus,
  Search,
  Sun,
  Wallet,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { ConsumableCard } from './components/ConsumableCard'
import { ConsumableForm } from './components/ConsumableForm'
import { useConsumables } from './hooks/useConsumables'
import { useTheme } from './hooks/useTheme'
import type { Consumable } from './types'
import {
  cn,
  getEffectiveExpiryDate,
  getExpiryStatus,
  getTotalCost,
  isLowStock,
} from './utils/helpers'

type SortBy = 'expiry' | 'name' | 'created'

function App() {
  const { items, categories, addItem, updateItem, deleteItem, adjustQuantity } = useConsumables()
  const { theme, setTheme } = useTheme()

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('全部')
  const [sortBy, setSortBy] = useState<SortBy>('expiry')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Consumable | null>(null)

  // Stats
  const stats = useMemo(() => {
    let expiring = 0
    let expired = 0
    let lowStock = 0
    for (const item of items) {
      const status = getExpiryStatus(item)
      if (status === 'expiring') expiring++
      else if (status === 'expired') expired++
      if (isLowStock(item)) lowStock++
    }
    return { total: items.length, expiring, expired, lowStock, cost: getTotalCost(items) }
  }, [items])

  // Filter & sort
  const filteredItems = useMemo(() => {
    let result = items
    if (activeCategory !== '全部') {
      result = result.filter((i) => i.category === activeCategory)
    }
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.note.toLowerCase().includes(q),
      )
    }
    const sorted = [...result]
    if (sortBy === 'expiry') {
      sorted.sort((a, b) => {
        const da = getEffectiveExpiryDate(a)
        const db = getEffectiveExpiryDate(b)
        if (!da) return 1
        if (!db) return -1
        return da.localeCompare(db)
      })
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name))
    } else {
      sorted.sort((a, b) => b.createdAt - a.createdAt)
    }
    return sorted
  }, [items, activeCategory, searchQuery, sortBy])

  const handleAdd = () => {
    setEditingItem(null)
    setIsFormOpen(true)
  }

  const handleEdit = (item: Consumable) => {
    setEditingItem(item)
    setIsFormOpen(true)
  }

  const handleSave = (data: Omit<Consumable, 'id' | 'createdAt'>) => {
    if (editingItem) {
      updateItem(editingItem.id, data)
    } else {
      addItem(data)
    }
    setIsFormOpen(false)
  }

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark')
    else if (theme === 'dark') setTheme('system')
    else setTheme('light')
  }
  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Package className="h-5 w-5" />
            </div>
            <h1 className="text-base font-bold text-text">耗材管理</h1>
          </div>
          <button
            onClick={cycleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-muted transition-colors hover:text-text dark:bg-surface-elevated"
            title="主题"
          >
            <ThemeIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 py-4 pb-24">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            icon={<Package className="h-4 w-4 text-indigo-dark" />}
            label="总数"
            value={String(stats.total)}
            sub={`${categories.length - 1} 个分类`}
          />
          <StatCard
            icon={<AlertTriangle className="h-4 w-4 text-amber" />}
            label="临期"
            value={String(stats.expiring)}
            sub={stats.expiring > 0 ? '需尽快使用' : '一切正常'}
            highlight={stats.expiring > 0 ? 'amber' : undefined}
          />
          <StatCard
            icon={<CalendarClock className="h-4 w-4 text-coral-dark" />}
            label="已过期"
            value={String(stats.expired)}
            sub={stats.expired > 0 ? '请处理' : '无过期'}
            highlight={stats.expired > 0 ? 'coral' : undefined}
          />
          <StatCard
            icon={<Wallet className="h-4 w-4 text-emerald-dark" />}
            label="总价值"
            value={`¥${stats.cost.toFixed(0)}`}
            sub={stats.lowStock > 0 ? `${stats.lowStock} 项低库存` : '库存充足'}
            highlight={stats.lowStock > 0 ? 'amber' : undefined}
          />
        </div>

        {/* Search & filter */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索名称、位置、备注..."
              className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-4 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-surface-elevated"
            />
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                  activeCategory === cat
                    ? 'bg-primary text-white'
                    : 'border border-border bg-surface text-text-secondary hover:border-primary hover:text-primary dark:bg-surface-elevated',
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-text-muted">排序：</span>
            {([
              ['expiry', '到期日'],
              ['name', '名称'],
              ['created', '添加时间'],
            ] as [SortBy, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSortBy(key)}
                className={cn(
                  'rounded-lg px-2.5 py-1 font-medium transition-colors',
                  sortBy === key
                    ? 'bg-primary-soft text-primary'
                    : 'text-text-muted hover:text-text',
                )}
              >
                {label}
              </button>
            ))}
            <span className="ml-auto text-text-muted">{filteredItems.length} 项</span>
          </div>
        </div>

        {/* List */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-16 dark:bg-surface-elevated">
            <Package className="mb-3 h-10 w-10 text-text-muted/40" />
            <p className="text-sm font-medium text-text-muted">
              {searchQuery || activeCategory !== '全部' ? '没有匹配的耗材' : '还没有耗材记录'}
            </p>
            <p className="mt-1 text-xs text-text-muted">点击下方按钮添加第一条记录</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredItems.map((item) => (
              <ConsumableCard
                key={item.id}
                item={item}
                onEdit={handleEdit}
                onDelete={deleteItem}
                onAdjustQty={adjustQuantity}
              />
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <button
        onClick={handleAdd}
        className="fixed bottom-6 left-1/2 z-40 flex h-14 -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:bg-indigo hover:shadow-xl active:scale-95"
      >
        <Plus className="h-5 w-5" />
        添加耗材
      </button>

      <ConsumableForm
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        initialItem={editingItem}
        categories={categories}
      />
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  sub,
  highlight,
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub: string
  highlight?: 'amber' | 'coral'
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border bg-surface p-3 dark:bg-surface-elevated',
        highlight === 'amber' ? 'border-amber/30 bg-amber-soft/30' : highlight === 'coral' ? 'border-coral/30 bg-coral-soft/30' : 'border-border',
      )}
    >
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-[11px] font-medium text-text-muted">{label}</span>
      </div>
      <p className="mt-1.5 text-xl font-bold text-text">{value}</p>
      <p className="text-[10px] text-text-muted">{sub}</p>
    </div>
  )
}

export default App
