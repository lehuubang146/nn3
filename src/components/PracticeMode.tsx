import { useMemo, useState } from 'react'
import {
  ArrowCounterClockwise,
  CheckCircle,
  Eye,
  Funnel,
  Image as ImageIcon,
  Shuffle,
  XCircle,
} from '@phosphor-icons/react'
import type { AnswerRecord, OptionLabel, StudyQuestion, StudySection } from '@/types/nn3'
import { filterQuestions, shuffleQuestions } from '@/lib/study'

interface PracticeModeProps {
  sections: StudySection[]
  questions: StudyQuestion[]
  answers: AnswerRecord
  onSelectAnswer: (questionId: string, option: OptionLabel) => void
  onResetProgress: () => void
  onOpenSourcePage: (pageNumber: number, label: string) => void
}

export function PracticeMode({
  sections,
  questions,
  answers,
  onSelectAnswer,
  onResetProgress,
  onOpenSourcePage,
}: PracticeModeProps) {
  const [sectionId, setSectionId] = useState<string>('all')
  const [onlyWrong, setOnlyWrong] = useState(false)
  const [search, setSearch] = useState('')
  const [shuffleSeed, setShuffleSeed] = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [reorderSelection, setReorderSelection] = useState<Record<string, number[]>>({})

  const filtered = useMemo(() => {
    const base = filterQuestions(questions, { sectionId, search, onlyWrong, answers })
    return shuffleSeed > 0 ? shuffleQuestions(base) : base
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, sectionId, search, onlyWrong, shuffleSeed, onlyWrong ? answers : null])

  const safeIndex = filtered.length > 0 ? Math.min(currentIndex, filtered.length - 1) : 0
  const currentQ = filtered[safeIndex] ?? null

  const currentSectionNote = useMemo(() => {
    if (!currentQ) return null
    return sections.find((s) => s.id === currentQ.sectionId)?.note ?? null
  }, [currentQ, sections])

  const currentSectionTitle = useMemo(() => {
    if (!currentQ) return ''
    return sections.find((s) => s.id === currentQ.sectionId)?.title ?? ''
  }, [currentQ, sections])

  const handleFilterChange = (nextSection: string) => {
    setSectionId(nextSection)
    setCurrentIndex(0)
  }

  const toggleReorderToken = (qId: string, tokenIndex: number) => {
    setReorderSelection((prev) => {
      const existing = prev[qId] ?? []
      if (existing.includes(tokenIndex)) {
        return { ...prev, [qId]: existing.filter((i) => i !== tokenIndex) }
      }
      return { ...prev, [qId]: [...existing, tokenIndex] }
    })
  }

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E5E5E0] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#52525B]">
            <Funnel size={15} />
            <span>Phần:</span>
          </div>
          <select
            value={sectionId}
            onChange={(e) => handleFilterChange(e.target.value)}
            aria-label="Lọc theo phần"
            className="h-9 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] px-3 text-sm font-medium text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="all">Tất cả 7 phần (300 câu)</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentIndex(0)
            }}
            placeholder="Tìm số câu hoặc từ tiếng Nhật..."
            aria-label="Tìm kiếm câu hỏi"
            className="h-9 min-w-[200px] flex-1 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] px-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A5F] focus:outline-none"
          />

          <button
            type="button"
            onClick={() => {
              setOnlyWrong((v) => !v)
              setCurrentIndex(0)
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
              onlyWrong
                ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                : 'border-[#E5E5E0] bg-white text-[#18181B] hover:bg-[#F4F4F0]'
            }`}
          >
            <XCircle size={15} weight={onlyWrong ? 'fill' : 'regular'} />
            Ôn câu sai
          </button>

          <button
            type="button"
            onClick={() => {
              setShuffleSeed((s) => s + 1)
              setCurrentIndex(0)
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
              shuffleSeed > 0
                ? 'border-[#1E3A5F] bg-[#1E3A5F]/10 text-[#1E3A5F]'
                : 'border-[#E5E5E0] bg-white text-[#18181B] hover:bg-[#F4F4F0]'
            }`}
          >
            <Shuffle size={15} />
            Trộn đề
          </button>

          {shuffleSeed > 0 && (
            <button
              type="button"
              onClick={() => {
                setShuffleSeed(0)
                setCurrentIndex(0)
              }}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E5E0] bg-white px-3 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F0]"
            >
              Thứ tự gốc
            </button>
          )}

          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3 text-xs font-medium text-[#52525B] transition hover:bg-[#F4F4F0] hover:text-[#18181B]"
          >
            <ArrowCounterClockwise size={14} />
            Làm lại từ đầu
          </button>
        </div>

        {/* Quick Question Jumper */}
        {filtered.length > 0 && (
          <div className="flex items-center justify-between gap-3 border-t border-[#F0F0EC] pt-3 text-xs text-[#52525B]">
            <span className="font-medium tabular-nums">
              Đang hiển thị câu {safeIndex + 1} / {filtered.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={safeIndex === 0}
                className="rounded-lg border border-[#E5E5E0] bg-white px-3 py-1.5 font-semibold text-[#18181B] transition hover:bg-[#F4F4F0] disabled:opacity-40"
              >
                Câu trước
              </button>
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(filtered.length - 1, i + 1))}
                disabled={safeIndex >= filtered.length - 1}
                className="rounded-lg bg-[#1E3A5F] px-3 py-1.5 font-semibold text-white transition hover:bg-[#162C49] disabled:opacity-40"
              >
                Câu tiếp
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {!currentQ ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E0] bg-white p-10 text-center">
          <CheckCircle size={32} className="text-[#15803D]" />
          <p className="text-base font-semibold text-[#18181B]">
            {onlyWrong
              ? 'Chưa có câu làm sai nào trong bộ lọc hiện tại.'
              : 'Không tìm thấy câu hỏi phù hợp.'}
          </p>
          <p className="max-w-md text-sm text-[#52525B]">
            {onlyWrong
              ? 'Hãy tắt bộ lọc "Ôn câu sai" hoặc chuyển sang phần khác để tiếp tục luyện tập.'
              : 'Thử xóa từ khóa tìm kiếm hoặc chọn "Tất cả 7 phần".'}
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyWrong(false)
              setSearch('')
              setSectionId('all')
              setCurrentIndex(0)
            }}
            className="mt-1 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#162C49]"
          >
            Xem tất cả câu hỏi
          </button>
        </div>
      ) : (
        /* Active Question Card */
        <div className="rounded-xl border border-[#E5E5E0] bg-white p-5 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#1E3A5F]/10 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#1E3A5F]">
                Câu {currentQ.number}
              </span>
              <span className="text-xs font-medium text-[#52525B]">{currentSectionTitle}</span>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenSourcePage(currentQ.pageNumber, `Câu ${currentQ.number} — ${currentSectionTitle}`)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] transition hover:border-[#1E3A5F]/40 hover:bg-[#1E3A5F]/5"
            >
              <ImageIcon size={15} />
              Xem ảnh gốc (Trang {currentQ.pageNumber})
            </button>
          </div>

          {currentSectionNote && (
            <div className="mb-4 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] px-3.5 py-2.5 text-xs leading-relaxed text-[#52525B]">
              {currentSectionNote}
            </div>
          )}

          <p className="font-jp mb-6 text-lg font-medium leading-relaxed text-[#18181B] sm:text-xl">
            {currentQ.prompt}
          </p>

          {currentQ.type === 'mcq' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQ.options.map((opt) => {
                const chosen = answers[currentQ.id]
                const isAnswered = Boolean(chosen)
                const isChosen = chosen === opt.label
                const isCorrect = currentQ.correctOption === opt.label

                let styleClass =
                  'border-[#E5E5E0] bg-[#FAFAF8] text-[#18181B] hover:border-[#1E3A5F]/50 hover:bg-white'
                if (isAnswered) {
                  if (isCorrect) {
                    styleClass = 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                  } else if (isChosen) {
                    styleClass = 'border-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D]'
                  } else {
                    styleClass = 'border-[#E5E5E0] bg-[#FAFAF8] text-[#71717A] opacity-75'
                  }
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onSelectAnswer(currentQ.id, opt.label)}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition active:scale-[0.99] ${styleClass}`}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-sm font-bold">{opt.label}.</span>
                      <span className="font-jp text-base font-medium">{opt.text}</span>
                    </div>
                    {isAnswered && isCorrect && (
                      <CheckCircle size={18} weight="fill" className="shrink-0 text-[#15803D]" />
                    )}
                    {isAnswered && isChosen && !isCorrect && (
                      <XCircle size={18} weight="fill" className="shrink-0 text-[#B91C1C]" />
                    )}
                  </button>
                )
              })}
            </div>
          ) : (
            /* Reorder Question (271-300) */
            <div className="space-y-4">
              <div className="min-h-[64px] rounded-xl border border-dashed border-[#D4D4CE] bg-[#FAFAF8] p-4">
                {(reorderSelection[currentQ.id] ?? []).length === 0 ? (
                  <p className="text-xs text-[#71717A]">
                    Bấm vào các mảnh từ bên dưới theo thứ tự để tự ghép câu ôn tập (không tự sinh đáp án ngoài đề gốc).
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {(reorderSelection[currentQ.id] ?? []).map((tokIdx, orderIdx) => (
                      <button
                        key={`${tokIdx}-${orderIdx}`}
                        type="button"
                        onClick={() => toggleReorderToken(currentQ.id, tokIdx)}
                        className="font-jp rounded-lg border border-[#1E3A5F] bg-[#1E3A5F]/10 px-3 py-1.5 text-sm font-medium text-[#1E3A5F] transition hover:bg-[#1E3A5F]/20"
                      >
                        {currentQ.tokens[tokIdx]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {currentQ.tokens.map((tok, idx) => {
                  const selected = (reorderSelection[currentQ.id] ?? []).includes(idx)
                  return (
                    <button
                      key={`${tok}-${idx}`}
                      type="button"
                      onClick={() => toggleReorderToken(currentQ.id, idx)}
                      className={`font-jp rounded-lg border px-3 py-2 text-sm font-medium transition ${
                        selected
                          ? 'border-[#E5E5E0] bg-[#F4F4F0] text-[#A1A1AA]'
                          : 'border-[#E5E5E0] bg-white text-[#18181B] hover:border-[#1E3A5F] hover:bg-[#FAFAF8]'
                      }`}
                    >
                      {tok}
                    </button>
                  )
                })}
              </div>

              {(reorderSelection[currentQ.id] ?? []).length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setReorderSelection((prev) => ({
                      ...prev,
                      [currentQ.id]: [],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B]"
                >
                  <ArrowCounterClockwise size={13} />
                  Xóa thứ tự đã ghép
                </button>
              )}
            </div>
          )}

          {/* Question Palette (Quick Jump Dots) */}
          <div className="mt-6 border-t border-[#F0F0EC] pt-4">
            <div className="flex flex-wrap gap-1.5">
              {filtered.slice(0, 60).map((q, idx) => {
                const chosen = q.type === 'mcq' ? answers[q.id] : undefined
                const isCurrent = idx === safeIndex
                let dotClass = 'border-[#E5E5E0] bg-white text-[#52525B] hover:border-[#1E3A5F]'
                if (chosen) {
                  dotClass =
                    q.type === 'mcq' && chosen === q.correctOption
                      ? 'border-[#15803D]/40 bg-[#F0FDF4] text-[#15803D]'
                      : 'border-[#B91C1C]/40 bg-[#FEF2F2] text-[#B91C1C]'
                }
                if (isCurrent) {
                  dotClass = 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-7 min-w-[32px] rounded-md border px-1.5 font-mono text-[11px] font-semibold tabular-nums transition ${dotClass}`}
                  >
                    {q.number}
                  </button>
                )
              })}
              {filtered.length > 60 && (
                <span className="inline-flex items-center gap-1 px-2 text-xs text-[#71717A]">
                  <Eye size={13} /> +{filtered.length - 60} câu (dùng thanh tìm kiếm hoặc lọc phần)
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
