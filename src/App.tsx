import { useEffect, useMemo, useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import {
  BookOpen,
  BookOpenText,
  GraduationCap,
  MagnifyingGlass,
  Moon,
  Sun,
} from '@phosphor-icons/react'
import rawData from '@/data/nn3-data.json'
import type { AnswerRecord, Nn3Dataset, OptionLabel } from '@/types/nn3'
import { computeStudyStats } from '@/lib/study'
import { PracticeMode } from '@/components/PracticeMode'
import { ReviewSheetMode } from '@/components/ReviewSheetMode'
import { ReadingMode } from '@/components/ReadingMode'
import { SourcePageModal } from '@/components/SourcePageModal'

const STORAGE_ANSWERS = 'nn3_answers_v1'
const STORAGE_FLAGS = 'nn3_flagged_v1'
const STORAGE_THEME = 'nn3_theme_v1'

const dataset = rawData as Nn3Dataset

function loadSavedAnswers(): AnswerRecord {
  try {
    const raw = localStorage.getItem(STORAGE_ANSWERS)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null ? (parsed as AnswerRecord) : {}
  } catch {
    return {}
  }
}

function loadSavedFlags(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_FLAGS)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_THEME)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Ignore
  }
  return 'light'
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme())
  const [answers, setAnswers] = useState<AnswerRecord>(() => loadSavedAnswers())
  const [flaggedIds, setFlaggedIds] = useState<string[]>(() => loadSavedFlags())
  const [sourceModal, setSourceModal] = useState<{
    pageNumber: number
    label: string
  } | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(STORAGE_THEME, theme)
    } catch {
      // Ignore
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANSWERS, JSON.stringify(answers))
    } catch {
      // Ignore
    }
  }, [answers])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FLAGS, JSON.stringify(flaggedIds))
    } catch {
      // Ignore
    }
  }, [flaggedIds])

  const stats = useMemo(
    () => computeStudyStats(dataset.questions, answers),
    [answers],
  )

  const handleSelectAnswer = (questionId: string, option: OptionLabel) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }))
  }

  const handleClearAnswer = (questionId: string) => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[questionId]
      return next
    })
  }

  const handleToggleFlag = (questionId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId],
    )
  }

  const handleResetProgress = () => {
    setAnswers({})
    setFlaggedIds([])
    try {
      localStorage.removeItem(STORAGE_ANSWERS)
      localStorage.removeItem(STORAGE_FLAGS)
    } catch {
      // Ignore
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Tabs.Root defaultValue="practice">
        {/* Sticky Topbar matching reference layout */}
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex h-14 max-w-[1152px] items-center justify-between gap-2 px-3 sm:px-6">
            <div className="flex shrink-0 items-center gap-2.5">
              <div
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
              >
                <GraduationCap size={18} />
              </div>
              <h1 className="hidden text-[15px] font-bold tracking-[-0.02em] whitespace-nowrap sm:block sm:text-base">
                Ôn Tập Nhật Ngữ 3
              </h1>
            </div>

            <Tabs.List
              aria-label="Chế độ học tập"
              className="flex min-w-0 items-center gap-1"
            >
              <Tabs.Trigger
                value="practice"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] data-[state=active]:bg-[var(--text-primary)] data-[state=active]:font-semibold data-[state=active]:text-[var(--bg-surface)] sm:px-3.5 sm:text-sm"
              >
                <BookOpen size={15} />
                <span>Ôn luyện</span>
              </Tabs.Trigger>
              <Tabs.Trigger
                value="review"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] data-[state=active]:bg-[var(--text-primary)] data-[state=active]:font-semibold data-[state=active]:text-[var(--bg-surface)] sm:px-3.5 sm:text-sm"
              >
                <MagnifyingGlass size={15} />
                <span className="hidden md:inline">Ngân hàng 300 câu</span>
                <span className="md:hidden">Tra cứu</span>
              </Tabs.Trigger>
              <Tabs.Trigger
                value="reading"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] data-[state=active]:bg-[var(--text-primary)] data-[state=active]:font-semibold data-[state=active]:text-[var(--bg-surface)] sm:px-3.5 sm:text-sm"
              >
                <BookOpenText size={15} />
                <span className="hidden md:inline">Bài đọc (10 bài)</span>
                <span className="md:hidden">Bài đọc</span>
              </Tabs.Trigger>
            </Tabs.List>

            <div className="flex shrink-0 items-center gap-2">
              <div
                title="Số câu đã trả lời đúng trong mục Ôn luyện"
                className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] sm:inline-flex"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--state-correct)]"
                />
                <span className="tabular-nums">
                  {stats.correct}/{stats.totalMcq} đã thuộc
                </span>
              </div>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                aria-label="Đổi giao diện Sáng hoặc Tối"
                title="Đổi giao diện Sáng / Tối"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]"
              >
                {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-[1152px] px-3 pt-4 pb-10 sm:px-6 sm:pt-6 sm:pb-12">
          <Tabs.Content value="practice" className="focus:outline-none">
            <PracticeMode
              sections={dataset.sections}
              questions={dataset.questions}
              answers={answers}
              flaggedIds={flaggedIds}
              onSelectAnswer={handleSelectAnswer}
              onClearAnswer={handleClearAnswer}
              onToggleFlag={handleToggleFlag}
              onResetProgress={handleResetProgress}
              onOpenSourcePage={(pageNumber, label) => setSourceModal({ pageNumber, label })}
            />
          </Tabs.Content>

          <Tabs.Content value="review" className="focus:outline-none">
            <ReviewSheetMode
              sections={dataset.sections}
              questions={dataset.questions}
              answers={answers}
              flaggedIds={flaggedIds}
              onToggleFlag={handleToggleFlag}
              onOpenSourcePage={(pageNumber, label) => setSourceModal({ pageNumber, label })}
            />
          </Tabs.Content>

          <Tabs.Content value="reading" className="focus:outline-none">
            <ReadingMode
              readings={dataset.readings}
              onOpenSourcePage={(pageNumber, label) => setSourceModal({ pageNumber, label })}
            />
          </Tabs.Content>
        </main>
      </Tabs.Root>

      <SourcePageModal
        pageNumber={sourceModal?.pageNumber ?? null}
        totalPages={dataset.meta.totalPages}
        contextLabel={sourceModal?.label}
        onClose={() => setSourceModal(null)}
        onChangePage={(pageNumber) =>
          setSourceModal((prev) => (prev ? { ...prev, pageNumber } : { pageNumber, label: '' }))
        }
      />
    </div>
  )
}

export default App
