import { useMemo, useState, type ReactNode } from 'react'
import { Eye, EyeSlash, Flag, Image as ImageIcon, MagnifyingGlass, X } from '@phosphor-icons/react'
import type { AnswerRecord, StudyQuestion, StudySection } from '@/types/nn3'
import { filterQuestions, type SmartFilter } from '@/lib/study'

interface ReviewSheetModeProps {
  sections: StudySection[]
  questions: StudyQuestion[]
  answers: AnswerRecord
  flaggedIds: string[]
  onToggleFlag: (questionId: string) => void
  onOpenSourcePage: (pageNumber: number, label: string) => void
}

function highlightText(text: string, query: string): ReactNode {
  const q = query.trim()
  if (!q) return text
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="search-hit">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

export function ReviewSheetMode({
  sections,
  questions,
  answers,
  flaggedIds,
  onToggleFlag,
  onOpenSourcePage,
}: ReviewSheetModeProps) {
  const [sectionId, setSectionId] = useState<string>('all')
  const [subset, setSubset] = useState<SmartFilter>('all')
  const [search, setSearch] = useState('')
  const [showAllAnswers, setShowAllAnswers] = useState(true)
  const [revealedSingle, setRevealedSingle] = useState<Record<string, boolean>>({})

  const filtered = useMemo(
    () =>
      filterQuestions(questions, {
        sectionId,
        search,
        smart: subset,
        answers,
        flaggedIds,
      }),
    [questions, sectionId, search, subset, answers, flaggedIds],
  )

  const sectionMap = useMemo(
    () => new Map(sections.map((s) => [s.id, s.title])),
    [sections],
  )

  return (
    <div className="mx-auto max-w-[896px] space-y-4">
      <div className="mono-card flex flex-col gap-3 p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm số câu hoặc từ khóa tiếng Nhật..."
              aria-label="Tìm trong ngân hàng 300 câu"
              className="h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] pr-9 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Xóa tìm kiếm"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            aria-label="Lọc theo phần"
            className="h-10 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="all">Tất cả 7 phần ({questions.length} câu)</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'wrong', label: 'Câu làm sai' },
                { id: 'flagged', label: 'Đã gắn cờ' },
              ] as { id: SmartFilter; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubset(item.id)}
                className={`h-8 rounded-lg border px-2.5 text-xs font-medium transition ${
                  subset === item.id
                    ? 'border-transparent bg-[var(--text-primary)] font-semibold text-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAllAnswers((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                showAllAnswers
                  ? 'border-transparent bg-[var(--text-primary)] text-[var(--bg-surface)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              {showAllAnswers ? <Eye size={14} /> : <EyeSlash size={14} />}
              {showAllAnswers ? 'Đang hiện đáp án' : 'Đang ẩn đáp án'}
            </button>
            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
              {filtered.length} câu
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mono-card px-5 py-12 text-center text-sm text-[var(--text-secondary)]">
          Không tìm thấy câu hỏi nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const isFlagged = flaggedIds.includes(q.id)
            const revealThis = showAllAnswers || Boolean(revealedSingle[q.id])

            return (
              <article key={q.id} className="mono-card p-4 sm:p-5">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[6px] bg-[var(--text-primary)] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[var(--bg-surface)]">
                      Câu {q.number}
                    </span>
                    <span className="rounded-[6px] bg-[var(--bg-muted)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                      {sectionMap.get(q.sectionId) ?? ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleFlag(q.id)}
                      aria-label={`Gắn cờ câu ${q.number}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
                    >
                      <Flag
                        size={13}
                        weight={isFlagged ? 'fill' : 'regular'}
                        className={isFlagged ? 'text-[var(--state-warn)]' : ''}
                      />
                    </button>

                    {!showAllAnswers && q.type === 'mcq' && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSingle((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                      >
                        <Eye size={13} />
                        {revealThis ? 'Ẩn' : 'Đáp án'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenSourcePage(q.pageNumber, `Câu ${q.number}`)}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
                    >
                      <ImageIcon size={13} />
                      Ảnh gốc (Tr.{q.pageNumber})
                    </button>
                  </div>
                </div>

                <p className="font-jp mb-3 text-[15px] font-medium leading-relaxed text-[var(--text-primary)] sm:text-base">
                  {highlightText(q.prompt, search)}
                </p>

                {q.type === 'mcq' && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const isCorrect = revealThis && opt.label === q.correctOption
                      return (
                        <div
                          key={opt.label}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[13px] ${
                            isCorrect
                              ? 'border-[var(--border-strong)] bg-[var(--state-correct-bg)] font-semibold'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                          }`}
                        >
                          <strong
                            className={`font-mono ${
                              isCorrect
                                ? 'text-[var(--state-correct)]'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {opt.label}.
                          </strong>
                          <span className="font-jp text-[var(--text-primary)]">
                            {highlightText(opt.text, search)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
