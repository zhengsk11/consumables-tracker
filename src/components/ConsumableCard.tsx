import {
  AlertTriangle,
  CalendarClock,
  Edit2,
  Flame,
  MapPin,
  Minus,
  Package,
  Plus,
  Trash2,
} from 'lucide-react'
import type { Consumable } from '../types'
import {
  cn,
  formatExpiry,
  getExpiryStatus,
  getOpenedProgress,
  getStatusInfo,
  isLowStock,
} from '../utils/helpers'

interface ConsumableCardProps {
  item: Consumable
  onEdit: (item: Consumable) => void
  onDelete: (id: string) => void
  onAdjustQty: (id: string, delta: number) => void
}

export function ConsumableCard({ item, onEdit, onDelete, onAdjustQty }: ConsumableCardProps) {
  const status = getExpiryStatus(item)
  const statusInfo = getStatusInfo(status)
  const expiryInfo = formatExpiry(item)
  const lowStock = isLowStock(item)
  const progress = getOpenedProgress(item)
  const isOpenedMode = item.expiryMode === 'opened'

  return (
    <div
      className={cn(
        'group rounded-2xl border bg-surface p-4 transition-all hover:shadow-sm dark:bg-surface-elevated',
        status === 'expired'
          ? 'border-coral/30'
          : status === 'expiring'
            ? 'border-amber/30'
            : 'border-border dark:border-border/50',
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-bold text-text">{item.name}</h3>
            <span
              className={cn(
                'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                statusInfo.bg,
                statusInfo.text,
              )}
            >
              {statusInfo.label}
            </span>
            {isOpenedMode && (
              <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-semibold text-coral-dark">
                <Flame className="h-3 w-3" />
                开封中
              </span>
            )}
            {lowStock && (
              <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-semibold text-amber">
                <AlertTriangle className="h-3 w-3" />
                低库存
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-text-muted">
            <span className="rounded-md bg-cream-dark px-1.5 py-0.5 font-medium text-text-secondary dark:bg-surface">
              {item.category}
            </span>
            {item.location && (
              <span className="flex items-center gap-0.5">
                <MapPin className="h-3 w-3" />
                {item.location}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 gap-1 opacity-60 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onEdit(item)}
            className="rounded-lg p-1.5 text-text-muted hover:bg-cream-dark hover:text-text dark:hover:bg-surface"
            aria-label="编辑"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (confirm(`确定删除「${item.name}」吗？`)) onDelete(item.id)
            }}
            className="rounded-lg p-1.5 text-text-muted hover:bg-coral-soft hover:text-coral-dark"
            aria-label="删除"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Expiry info with progress bar */}
      {(isOpenedMode || item.expiryDate) && (
        <div className="mt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isOpenedMode ? (
                <Flame className={cn('h-4 w-4', statusInfo.text)} />
              ) : (
                <CalendarClock className={cn('h-4 w-4', statusInfo.text)} />
              )}
              <span className="text-xs text-text-secondary">{expiryInfo.date}</span>
            </div>
            {expiryInfo.remaining && (
              <span className={cn('text-xs font-bold', statusInfo.text)}>
                {expiryInfo.remaining}
              </span>
            )}
          </div>

          {/* Progress bar for opened mode */}
          {isOpenedMode && progress !== null && (
            <div className="mt-2">
              <div className="h-2 w-full overflow-hidden rounded-full bg-cream-dark dark:bg-surface">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    status === 'expired'
                      ? 'bg-coral'
                      : status === 'expiring'
                        ? 'bg-amber'
                        : 'bg-emerald',
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
              {expiryInfo.countdownText && (
                <p className="mt-1 text-[10px] text-text-muted">{expiryInfo.countdownText}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer: quantity & price */}
      <div className="mt-3 flex items-center justify-between border-t border-border pt-3 dark:border-border/50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onAdjustQty(item.id, -1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-cream-dark text-text-secondary transition-colors hover:bg-coral-soft hover:text-coral-dark dark:bg-surface"
            aria-label="减少"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="flex min-w-[60px] items-center justify-center gap-1 text-sm font-bold text-text">
            <Package className="h-3.5 w-3.5 text-text-muted" />
            {item.quantity}
            <span className="text-xs font-normal text-text-muted">{item.unit}</span>
          </span>
          <button
            onClick={() => onAdjustQty(item.id, 1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-cream-dark text-text-secondary transition-colors hover:bg-emerald-soft hover:text-emerald-dark dark:bg-surface"
            aria-label="增加"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {item.price > 0 && (
          <div className="text-right">
            <p className="text-xs text-text-muted">
              ¥{item.price.toFixed(2)}/{item.unit}
            </p>
            <p className="text-sm font-semibold text-text">
              ¥{(item.price * item.quantity).toFixed(2)}
            </p>
          </div>
        )}
      </div>

      {item.note && (
        <p className="mt-2 text-xs text-text-secondary line-clamp-1">{item.note}</p>
      )}
    </div>
  )
}
