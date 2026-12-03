import { useEffect, useMemo, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Eye,
  Flag,
  Image as ImageIcon,
  SquaresFour,
  X,
  XCircle,
} from '@phosphor-icons/react'
import type { AnswerRecord, OptionLabel, StudyQuestion, StudySection } from '@/types/nn3'
import { filterQuestions, shuffleQuestions, type SmartFilter } from '@/lib/study'

interface PracticeModeProps {
  sections: StudySection[]
  questions: StudyQuestion[]
  answers: AnswerRecord
  flaggedIds: string[]
  onSelectAnswer: (questionId: string, option: OptionLabel) => void
  onClearAnswer: (questionId: string) => void
  onToggleFlag: (questionId: string) => void
  onResetProgress: () => void
  onOpenSourcePage: (pageNumber: number, label: string) => void
}

export function PracticeMode({
  sections,
  questions,
  answers,
  flaggedIds,
  onSelectAnswer,
  onClearAnswer,
  onToggleFlag,
  onResetProgress,
  onOpenSourcePage,
}: PracticeModeProps) {
  const [sectionId, setSectionId] = useState<string>('all')
  const [smart, setSmart] = useState<SmartFilter>('all')
  const [instantFeedback, setInstantFeedback] = useState(true)
  const [shuffleOrder, setShuffleOrder] = useState(false)
  const [shuffleSeed, setShuffleSeed] = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const [reorderSelection, setReorderSelection] = useState<Record<string, number[]>>({})
  const [confirmReset, setConfirmReset] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const orderedQuestions = useMemo(() => {
    if (!shuffleOrder) return questions
    return shuffleQuestions(questions)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, shuffleOrder, shuffleSeed])

  const filtered = useMemo(
    () =>
      filterQuestions(orderedQuestions, {
        sectionId,
        search: '',
        smart,
        answers,
        flaggedIds,
      }),
    [orderedQuestions, sectionId, smart, answers, flaggedIds],
  )

  const safeIndex = filtered.length > 0 ? Math.min(currentIndex, filtered.length - 1) : 0
  const currentQ = filtered[safeIndex] ?? null

  const smartCounts = useMemo(() => {
    const wrongCount = questions.filter(
      (q) => q.type === 'mcq' && answers[q.id] && answers[q.id] !== q.correctOption,
    ).length
    const unansweredCount = questions.filter((q) => !answers[q.id]).length
    return {
      all: questions.length,
      unanswered: unansweredCount,
      wrong: wrongCount,
      flagged: flaggedIds.length,
    }
  }, [questions, answers, flaggedIds])

  const currentSection = useMemo(
    () => (currentQ ? sections.find((s) => s.id === currentQ.sectionId) ?? null : null),
    [currentQ, sections],
  )

  // Keyboard shortcuts (1-4 select, Left/Right navigate, F flag)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')
      ) {
        return
      }
      if (!currentQ) return

      if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1))
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(filtered.length - 1, i + 1))
      } else if (e.key.toLowerCase() === 'f') {
        onToggleFlag(currentQ.id)
      } else if (currentQ.type === 'mcq' && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1
        const opt = currentQ.options[idx]
        if (opt) onSelectAnswer(currentQ.id, opt.label)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [currentQ, filtered.length, onSelectAnswer, onToggleFlag])

  const toggleReorderToken = (qId: string, tokenIndex: number) => {
    setReorderSelection((prev) => {
      const existing = prev[qId] ?? []
      if (existing.includes(tokenIndex)) {
        return { ...prev, [qId]: existing.filter((i) => i !== tokenIndex) }
      }
      return { ...prev, [qId]: [...existing, tokenIndex] }
    })
  }

  const renderNavigatorBody = (onJump?: () => void) => (
    <>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-[0.04em] text-[var(--text-secondary)]">
          Bản đồ câu hỏi
        </h2>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {filtered.length} câu
        </span>
      </div>

      <div className="grid max-h-[360px] grid-cols-7 gap-1.5 overflow-y-auto pr-1 lg:grid-cols-6">
        {filtered.map((item, idx) => {
          const rec = answers[item.id]
          const isCurrent = idx === safeIndex
          const isFlagged = flaggedIds.includes(item.id)
          const showResult =
            item.type === 'mcq' && Boolean(rec) && (instantFeedback || Boolean(revealedIds[item.id]))

          let cellClass =
            'border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
          if (showResult && item.type === 'mcq') {
            cellClass =
              rec === item.correctOption
                ? 'border-transparent bg-[var(--state-correct)] text-white'
                : 'border-transparent bg-[var(--state-wrong)] text-white'
          } else if (rec) {
            cellClass =
              'border-transparent bg-[var(--text-primary)] text-[var(--bg-surface)]'
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCurrentIndex(idx)
                onJump?.()
              }}
              aria-label={`Câu ${item.number}`}
              className={`relative flex h-8 items-center justify-center rounded-[6px] border font-mono text-xs font-semibold tabular-nums transition ${cellClass} ${
                isCurrent ? 'ring-2 ring-[var(--text-primary)] ring-offset-1 ring-offset-[var(--bg-surface)]' : ''
              }`}
            >
              {item.number}
              {isFlagged && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-[var(--bg-surface)] bg-[var(--state-warn)]"
                />
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--state-correct)]" />
          Đúng
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--state-wrong)]" />
          Sai
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--state-warn)]" />
          Gắn cờ
        </span>
      </div>

      <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
          >
            <ArrowCounterClockwise size={13} />
            Đặt lại tiến độ ôn tập
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--state-wrong)]">
              Xóa toàn bộ tiến độ &amp; câu sai?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress()
                  setRevealedIds({})
                  setReorderSelection({})
                  setConfirmReset(false)
                }}
                className="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-[var(--state-wrong)] px-2.5 text-xs font-semibold text-white transition hover:opacity-90"
              >
                Xóa hết
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )

  const smartPills: { id: SmartFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Tất cả', count: smartCounts.all },
    { id: 'unanswered', label: 'Chưa làm', count: smartCounts.unanswered },
    { id: 'wrong', label: 'Câu làm sai', count: smartCounts.wrong },
    { id: 'flagged', label: 'Đã gắn cờ', count: smartCounts.flagged },
  ]

  const isFlagged = currentQ ? flaggedIds.includes(currentQ.id) : false
  const chosen = currentQ?.type === 'mcq' ? answers[currentQ.id] : undefined
  const isRevealed =
    currentQ?.type === 'mcq' &&
    (Boolean(revealedIds[currentQ.id]) || (instantFeedback && Boolean(chosen)))

  return (
    <div className="space-y-4">
      {/* Filter Strip */}
      <div className="mono-card flex flex-col gap-3 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {smartPills.map((pill) => {
              const active = smart === pill.id
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setSmart(pill.id)
                    setCurrentIndex(0)
                  }}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition ${
                    active
                      ? 'border-transparent bg-[var(--text-primary)] font-semibold text-[var(--bg-surface)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`rounded-[5px] px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-[var(--bg-surface)] dark:bg-black/20'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              )
            })}
          </div>

          <select
            value={sectionId}
            onChange={(e) => {
              setSectionId(e.target.value)
              setCurrentIndex(0)
            }}
            aria-label="Lọc theo phần"
            className="h-[34px] max-w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="all">Tất cả 7 phần ({questions.length} câu)</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-2.5 text-xs text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer select-none items-center gap-2">
              <input
                type="checkbox"
                checked={instantFeedback}
                onChange={(e) => setInstantFeedback(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-[var(--text-primary)]"
              />
              <span>Chấm ngay khi chọn</span>
            </label>

            <label className="inline-flex cursor-pointer select-none items-center gap-2">
              <input
                type="checkbox"
                checked={shuffleOrder}
                onChange={(e) => {
                  const checked = e.target.checked
                  setShuffleOrder(checked)
                  if (checked) setShuffleSeed((s) => s + 1)
                  setCurrentIndex(0)
                }}
                className="h-4 w-4 cursor-pointer accent-[var(--text-primary)]"
              />
              <span>Trộn thứ tự câu</span>
            </label>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              <SquaresFour size={14} />
              Bản đồ ({filtered.length})
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-column Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          {!currentQ ? (
            <div className="mono-card flex flex-col items-center px-5 py-12 text-center">
              <CheckCircle size={28} className="mb-2.5 text-[var(--state-correct)]" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {smart === 'wrong'
                  ? 'Chưa có câu nào trong mục Câu làm sai'
                  : smart === 'flagged'
                    ? 'Chưa có câu nào được gắn cờ'
                    : smart === 'unanswered'
                      ? 'Bạn đã hoàn thành hết các câu trong bộ lọc này'
                      : 'Không có câu hỏi nào phù hợp bộ lọc'}
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
                {smart === 'wrong'
                  ? 'Khi bạn chọn sai một câu trong lúc ôn luyện, câu đó sẽ tự động lưu tại đây để luyện lại.'
                  : smart === 'flagged'
                    ? 'Bấm nút Gắn cờ (hoặc phím F) ở góc trên mỗi câu để đánh dấu các câu cần xem lại.'
                    : 'Hãy chuyển lại bộ lọc Tất cả để tiếp tục ôn tập toàn bộ 300 câu.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSmart('all')
                  setSectionId('all')
                  setCurrentIndex(0)
                }}
                className="mt-4 inline-flex h-9 items-center rounded-lg bg-[var(--action-bg)] px-4 text-xs font-semibold text-[var(--action-fg)] transition hover:bg-[var(--action-hover)]"
              >
                Quay lại tất cả {questions.length} câu
              </button>
            </div>
          ) : (
            <div className="mono-card p-[18px] sm:p-6">
              {/* Question Header */}
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-[6px] bg-[var(--text-primary)] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[var(--bg-surface)]">
                    Câu {currentQ.number}
                  </span>
                  {currentSection && (
                    <span className="rounded-[6px] bg-[var(--bg-muted)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)]">
                      {currentSection.title}
                    </span>
                  )}
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {safeIndex + 1} / {filtered.length}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleFlag(currentQ.id)}
                    aria-pressed={isFlagged}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
                      isFlagged
                        ? 'border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--text-primary)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <Flag
                      size={14}
                      weight={isFlagged ? 'fill' : 'regular'}
                      className={isFlagged ? 'text-[var(--state-warn)]' : ''}
                    />
                    <span>{isFlagged ? 'Đã gắn cờ' : 'Gắn cờ'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenSourcePage(
                        currentQ.pageNumber,
                        `Câu ${currentQ.number}${currentSection ? ` — ${currentSection.title}` : ''}`,
                      )
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)]"
                  >
                    <ImageIcon size={14} />
                    <span>Xem ảnh gốc (Trang {currentQ.pageNumber})</span>
                  </button>
                </div>
              </div>

              {currentSection?.note && (
                <div className="mb-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                  {currentSection.note}
                </div>
              )}

              {/* Question Stem */}
              <p className="font-jp mb-4 max-w-[68ch] text-base font-semibold leading-relaxed text-[var(--text-primary)] sm:text-lg">
                {currentQ.prompt}
              </p>

              {/* MCQ Options (Vertical Stack matching reference) */}
              {currentQ.type === 'mcq' ? (
                <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Các phương án trả lời">
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = chosen === opt.label
                    const isTrue = opt.label === currentQ.correctOption

                    let btnClass =
                      'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] hover:border-[var(--text-muted)]'
                    let keyClass = 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'

                    if (isRevealed) {
                      if (isTrue) {
                        btnClass = 'border-[var(--border-strong)] bg-[var(--state-correct-bg)]'
                        keyClass = 'bg-[var(--state-correct)] text-white'
                      } else if (isSelected) {
                        btnClass = 'border-[var(--border-strong)] bg-[var(--state-wrong-bg)]'
                        keyClass = 'bg-[var(--state-wrong)] text-white'
                      }
                    } else if (isSelected) {
                      btnClass = 'border-2 border-[var(--text-primary)] bg-[var(--bg-muted)]'
                      keyClass = 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                    }

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onSelectAnswer(currentQ.id, opt.label)}
                        className={`flex min-h-[52px] w-full items-start gap-3 rounded-[10px] border px-3.5 py-3 text-left transition ${btnClass}`}
                      >
                        <span
                          className={`mt-0.5 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[6px] font-mono text-xs font-bold ${keyClass}`}
                        >
                          {opt.label}
                        </span>
                        <span className="font-jp flex-1 text-[15px] leading-normal text-[var(--text-primary)]">
                          {opt.text}
                        </span>

                        {isRevealed && isTrue ? (
                          <CheckCircle
                            size={18}
                            weight="bold"
                            className="mt-0.5 shrink-0 text-[var(--state-correct)]"
                          />
                        ) : isRevealed && isSelected && !isTrue ? (
                          <XCircle
                            size={18}
                            weight="bold"
                            className="mt-0.5 shrink-0 text-[var(--state-wrong)]"
                          />
                        ) : (
                          <span className="mt-0.5 hidden rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)] sm:inline-block">
                            {idx + 1}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              ) : (
                /* Reorder Question (271-300) */
                <div className="space-y-3.5">
                  <div className="min-h-[64px] rounded-[10px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5">
                    {(reorderSelection[currentQ.id] ?? []).length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">
                        Bấm vào các mảnh từ bên dưới theo thứ tự để tự ghép câu (giữ nguyên dữ liệu gốc, không tự sinh đáp án).
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {(reorderSelection[currentQ.id] ?? []).map((tokIdx, orderIdx) => (
                          <button
                            key={`${tokIdx}-${orderIdx}`}
                            type="button"
                            onClick={() => toggleReorderToken(currentQ.id, tokIdx)}
                            className="font-jp rounded-lg bg-[var(--text-primary)] px-3 py-1.5 text-sm font-medium text-[var(--bg-surface)] transition hover:opacity-90"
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
                              ? 'border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-muted)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]'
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
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <ArrowCounterClockwise size={13} />
                      Xóa thứ tự đã ghép
                    </button>
                  )}
                </div>
              )}

              {/* Feedback Banner (No auto-opened image; only clickable link) */}
              {isRevealed && currentQ.type === 'mcq' && (
                <div
                  className={`mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-strong)] px-3.5 py-2.5 text-[13px] font-medium ${
                    chosen
                      ? chosen === currentQ.correctOption
                        ? 'bg-[var(--state-correct-bg)]'
                        : 'bg-[var(--state-wrong-bg)]'
                      : 'bg-[var(--bg-muted)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {chosen ? (
                      chosen === currentQ.correctOption ? (
                        <span className="rounded-[5px] bg-[var(--state-correct)] px-2 py-0.5 text-xs font-bold text-white">
                          Chính xác
                        </span>
                      ) : (
                        <span className="rounded-[5px] bg-[var(--state-wrong)] px-2 py-0.5 text-xs font-bold text-white">
                          Chưa đúng
                        </span>
                      )
                    ) : (
                      <span className="rounded-[5px] bg-[var(--text-primary)] px-2 py-0.5 text-xs font-bold text-[var(--bg-surface)]">
                        Đáp án gốc
                      </span>
                    )}
                    <span className="text-[var(--text-primary)]">
                      Đáp án tô đậm: <strong>{currentQ.correctOption}</strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenSourcePage(currentQ.pageNumber, `Câu ${currentQ.number}`)
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-primary)] underline underline-offset-2"
                  >
                    <ImageIcon size={13} />
                    Đối chiếu ảnh gốc (Trang {currentQ.pageNumber})
                  </button>
                </div>
              )}

              {/* Question Footer */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  disabled={safeIndex === 0}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-muted)] disabled:opacity-45"
                >
                  <ArrowLeft size={14} />
                  Câu trước
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {currentQ.type === 'mcq' && !isRevealed && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [currentQ.id]: true }))
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]"
                    >
                      <Eye size={14} />
                      Hiện đáp án
                    </button>
                  )}

                  {currentQ.type === 'mcq' && (chosen || revealedIds[currentQ.id]) && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearAnswer(currentQ.id)
                        setRevealedIds((prev) => {
                          const next = { ...prev }
                          delete next[currentQ.id]
                          return next
                        })
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]"
                    >
                      <ArrowCounterClockwise size={13} />
                      Làm lại câu
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(filtered.length - 1, i + 1))}
                    disabled={safeIndex >= filtered.length - 1}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--action-bg)] px-3.5 text-[13px] font-semibold text-[var(--action-fg)] transition hover:bg-[var(--action-hover)] disabled:opacity-45"
                  >
                    Câu tiếp
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              <p className="mt-3 hidden text-[11px] text-[var(--text-muted)] sm:block">
                Phím tắt: 1–4 chọn đáp án · ← / → chuyển câu · F gắn cờ
              </p>
            </div>
          )}
        </div>

        {/* Sticky Desktop Sidebar Navigator */}
        <aside className="hidden lg:block">
          <div className="mono-card sticky top-[72px] p-4">
            {renderNavigatorBody()}
          </div>
        </aside>
      </div>

      {/* Mobile Question Map Modal */}
      <Dialog.Root open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-50 mx-auto max-h-[85vh] max-w-lg -translate-y-1/2 overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-elevated)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <Dialog.Title className="text-sm font-semibold">Chọn câu hỏi nhanh</Dialog.Title>
              <Dialog.Description className="sr-only">
                Bản đồ di chuyển nhanh giữa các câu hỏi
              </Dialog.Description>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Đóng bản đồ câu hỏi"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                >
                  <X size={15} weight="bold" />
                </button>
              </Dialog.Close>
            </div>
            <div className="p-4">{renderNavigatorBody(() => setMobileNavOpen(false))}</div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
