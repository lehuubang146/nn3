import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import {
  ArrowClockwise,
  CaretLeft,
  CaretRight,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  X,
} from '@phosphor-icons/react'
import { getSourcePageUrl } from '@/lib/study'

interface SourcePageModalProps {
  pageNumber: number | null
  totalPages: number
  contextLabel?: string
  onClose: () => void
  onChangePage: (page: number) => void
}

export function SourcePageModal({
  pageNumber,
  totalPages,
  contextLabel,
  onClose,
  onChangePage,
}: SourcePageModalProps) {
  const [zoom, setZoom] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  const open = pageNumber !== null

  useEffect(() => {
    if (pageNumber !== null) {
      setLoading(true)
      setError(false)
      setZoom(1)
    }
  }, [pageNumber])

  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65" />
        <Dialog.Content className="fixed inset-3 z-50 mx-auto flex max-w-4xl flex-col overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-elevated)] sm:inset-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="min-w-0">
              <Dialog.Title className="text-sm font-semibold text-[var(--text-primary)]">
                Ảnh chụp từ tài liệu gốc (.docx) — Trang {pageNumber ?? ''} / {totalPages}
              </Dialog.Title>
              {contextLabel ? (
                <Dialog.Description className="truncate text-xs text-[var(--text-secondary)]">
                  {contextLabel}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">
                  Xem ảnh chụp trang tài liệu gốc để đối chiếu độ chính xác
                </Dialog.Description>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => pageNumber && pageNumber > 1 && onChangePage(pageNumber - 1)}
                disabled={!pageNumber || pageNumber <= 1}
                aria-label="Trang trước"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)] disabled:opacity-40"
              >
                <CaretLeft size={16} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => pageNumber && pageNumber < totalPages && onChangePage(pageNumber + 1)}
                disabled={!pageNumber || pageNumber >= totalPages}
                aria-label="Trang sau"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)] disabled:opacity-40"
              >
                <CaretRight size={16} weight="bold" />
              </button>

              <span className="mx-1 h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                aria-label="Thu nhỏ"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
              >
                <MagnifyingGlassMinus size={16} />
              </button>
              <span className="w-11 text-center font-mono text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                aria-label="Phóng to"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
              >
                <MagnifyingGlassPlus size={16} />
              </button>

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Đóng ảnh gốc"
                  className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
                >
                  <X size={16} weight="bold" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          <div className="relative flex-1 overflow-auto bg-[var(--bg-canvas)] p-4">
            {open && pageNumber !== null && (
              <div className="flex min-h-full items-start justify-center">
                {loading && !error && (
                  <div className="h-[620px] w-full max-w-2xl animate-pulse rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)]" />
                )}

                {error ? (
                  <div className="flex max-w-md flex-col items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Không thể tải ảnh trang {pageNumber}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setError(false)
                        setLoading(true)
                        setRetryKey((k) => k + 1)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--action-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--action-fg)] transition hover:bg-[var(--action-hover)]"
                    >
                      <ArrowClockwise size={14} weight="bold" />
                      Thử tải lại
                    </button>
                  </div>
                ) : (
                  <img
                    key={`${pageNumber}-${retryKey}`}
                    src={getSourcePageUrl(pageNumber)}
                    alt={`Trang ${pageNumber} của tài liệu gốc Nhật Ngữ 3`}
                    style={{ width: `${zoom * 720}px` }}
                    onLoad={() => setLoading(false)}
                    onError={() => {
                      setLoading(false)
                      setError(true)
                    }}
                    className={`max-w-none rounded-lg border border-[var(--border-subtle)] bg-white ${
                      loading ? 'hidden' : 'block'
                    }`}
                  />
                )}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
