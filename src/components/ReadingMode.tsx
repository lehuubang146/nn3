import { useState } from 'react'
import { BookOpenText, Image as ImageIcon } from '@phosphor-icons/react'
import type { ReadingPassage } from '@/types/nn3'

interface ReadingModeProps {
  readings: ReadingPassage[]
  onOpenSourcePage: (pageNumber: number, label: string) => void
}

type FontScale = 'sm' | 'md' | 'lg'

export function ReadingMode({ readings, onOpenSourcePage }: ReadingModeProps) {
  const [selectedId, setSelectedId] = useState<string>(readings[0]?.id ?? '')
  const [fontScale, setFontScale] = useState<FontScale>('md')

  const active = readings.find((r) => r.id === selectedId) ?? readings[0]

  const textSizeClass =
    fontScale === 'sm'
      ? 'text-base leading-8'
      : fontScale === 'lg'
        ? 'text-xl leading-10'
        : 'text-lg leading-9'

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
      <aside className="mono-card p-3">
        <div className="mb-2 flex items-center gap-2 px-2 py-1 text-xs font-bold uppercase tracking-[0.04em] text-[var(--text-secondary)]">
          <BookOpenText size={15} />
          <span>10 Bài đọc hiểu</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:grid-cols-1">
          {readings.map((r) => {
            const isActive = active?.id === r.id
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-[var(--text-primary)] font-semibold text-[var(--bg-surface)]'
                    : 'bg-[var(--bg-muted)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <span>{r.title}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isActive ? 'opacity-80' : 'text-[var(--text-muted)]'
                  }`}
                >
                  Tr.{r.pageNumber}
                </span>
              </button>
            )
          })}
        </div>
      </aside>

      {active && (
        <section className="mono-card p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{active.title}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5 text-xs">
                {(['sm', 'md', 'lg'] as FontScale[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFontScale(size)}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      fontScale === size
                        ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {size === 'sm' ? 'Nhỏ' : size === 'md' ? 'Vừa' : 'Lớn'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onOpenSourcePage(active.pageNumber, active.title)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
              >
                <ImageIcon size={14} />
                Xem ảnh gốc (Trang {active.pageNumber})
              </button>
            </div>
          </div>

          <p className={`font-jp max-w-[70ch] whitespace-pre-wrap text-[var(--text-primary)] ${textSizeClass}`}>
            {active.content}
          </p>
        </section>
      )}
    </div>
  )
}
