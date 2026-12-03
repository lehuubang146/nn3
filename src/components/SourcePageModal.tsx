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
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#18181B]/60 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed inset-3 z-50 mx-auto flex max-w-5xl flex-col overflow-hidden rounded-xl border border-[#E5E5E0] bg-white shadow-2xl sm:inset-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E0] bg-[#FAFAF8] px-4 py-3">
            <div className="min-w-0">
              <Dialog.Title className="text-sm font-semibold text-[#18181B] sm:text-base">
                Ảnh chụp tài liệu gốc — Trang {pageNumber ?? ''} / {totalPages}
              </Dialog.Title>
              {contextLabel ? (
                <Dialog.Description className="truncate text-xs text-[#52525B]">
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#18181B] transition hover:bg-[#F4F4F0] disabled:opacity-40"
              >
                <CaretLeft size={16} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => pageNumber && pageNumber < totalPages && onChangePage(pageNumber + 1)}
                disabled={!pageNumber || pageNumber >= totalPages}
                aria-label="Trang sau"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#18181B] transition hover:bg-[#F4F4F0] disabled:opacity-40"
              >
                <CaretRight size={16} weight="bold" />
              </button>

              <span className="mx-1 h-4 w-px bg-[#E5E5E0]" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                aria-label="Thu nhỏ"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#18181B] transition hover:bg-[#F4F4F0]"
              >
                <MagnifyingGlassMinus size={16} />
              </button>
              <span className="w-11 text-center font-mono text-xs font-medium tabular-nums text-[#52525B]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                aria-label="Phóng to"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#18181B] transition hover:bg-[#F4F4F0]"
              >
                <MagnifyingGlassPlus size={16} />
              </button>

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Đóng ảnh gốc"
                  className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#18181B] transition hover:bg-[#F4F4F0]"
                >
                  <X size={16} weight="bold" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          <div className="relative flex-1 overflow-auto bg-[#F4F4F0] p-4 sm:p-6">
            {open && pageNumber !== null && (
              <div className="flex min-h-full items-start justify-center">
                {loading && !error && (
                  <div className="h-[640px] w-full max-w-2xl animate-pulse rounded-lg border border-[#E5E5E0] bg-white/80" />
                )}

                {error ? (
                  <div className="flex max-w-md flex-col items-center gap-3 rounded-xl border border-[#E5E5E0] bg-white p-6 text-center">
                    <p className="text-sm font-medium text-[#18181B]">
                      Không thể tải ảnh trang {pageNumber}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setError(false)
                        setLoading(true)
                        setRetryKey((k) => k + 1)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#162C49]"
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
                    className={`max-w-none rounded-lg border border-[#E5E5E0] bg-white shadow-sm ${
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
