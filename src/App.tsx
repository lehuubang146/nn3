import { useEffect, useMemo, useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { BookOpenText, CheckSquareOffset, ListBullets } from '@phosphor-icons/react'
import rawData from '@/data/nn3-data.json'
import type { AnswerRecord, Nn3Dataset, OptionLabel } from '@/types/nn3'
import { computeStudyStats } from '@/lib/study'
import { PracticeMode } from '@/components/PracticeMode'
import { ReviewSheetMode } from '@/components/ReviewSheetMode'
import { ReadingMode } from '@/components/ReadingMode'
import { SourcePageModal } from '@/components/SourcePageModal'

const STORAGE_KEY = 'nn3_answers_v1'
const dataset = rawData as Nn3Dataset

function loadSavedAnswers(): AnswerRecord {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null ? (parsed as AnswerRecord) : {}
  } catch {
    return {}
  }
}

export function App() {
  const [answers, setAnswers] = useState<AnswerRecord>(() => loadSavedAnswers())
  const [sourceModal, setSourceModal] = useState<{
    pageNumber: number
    label: string
  } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers))
    } catch {
      // Ignore storage quota errors
    }
  }, [answers])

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

  const handleResetProgress = () => {
    setAnswers({})
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#FAFAF8] text-[#18181B]">
      {/* Header */}
      <header className="border-b border-[#E5E5E0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#18181B] sm:text-2xl">
              {dataset.meta.title}
            </h1>
            <p className="mt-1 text-xs text-[#52525B] sm:text-sm">
              {dataset.meta.subtitle}
            </p>
          </div>

          {/* Progress Summary */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E5E0] bg-[#FAFAF8] px-4 py-2.5 text-xs">
            <div>
              <span className="text-[#52525B]">Đã làm: </span>
              <span className="font-mono font-bold tabular-nums text-[#18181B]">
                {stats.answered}/{stats.totalMcq}
              </span>
            </div>
            <span className="h-3.5 w-px bg-[#E5E5E0]" aria-hidden="true" />
            <div>
              <span className="text-[#52525B]">Đúng: </span>
              <span className="font-mono font-bold tabular-nums text-[#15803D]">
                {stats.correct}
              </span>
            </div>
            <span className="h-3.5 w-px bg-[#E5E5E0]" aria-hidden="true" />
            <div>
              <span className="text-[#52525B]">Sai: </span>
              <span className="font-mono font-bold tabular-nums text-[#B91C1C]">
                {stats.wrong}
              </span>
            </div>
            <span className="h-3.5 w-px bg-[#E5E5E0]" aria-hidden="true" />
            <div>
              <span className="text-[#52525B]">Tỷ lệ: </span>
              <span className="font-mono font-bold tabular-nums text-[#1E3A5F]">
                {stats.accuracyPercent}%
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Tabs.Root defaultValue="practice" className="space-y-5">
          <Tabs.List
            aria-label="Chế độ ôn tập"
            className="inline-flex w-full flex-wrap gap-1.5 rounded-xl border border-[#E5E5E0] bg-white p-1.5 sm:w-auto"
          >
            <Tabs.Trigger
              value="practice"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-[#52525B] transition hover:text-[#18181B] data-[state=active]:bg-[#1E3A5F] data-[state=active]:text-white sm:flex-initial"
            >
              <CheckSquareOffset size={17} />
              Luyện tập (300 câu)
            </Tabs.Trigger>
            <Tabs.Trigger
              value="review"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-[#52525B] transition hover:text-[#18181B] data-[state=active]:bg-[#1E3A5F] data-[state=active]:text-white sm:flex-initial"
            >
              <ListBullets size={17} />
              Ôn nhanh toàn bộ đề
            </Tabs.Trigger>
            <Tabs.Trigger
              value="reading"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-[#52525B] transition hover:text-[#18181B] data-[state=active]:bg-[#1E3A5F] data-[state=active]:text-white sm:flex-initial"
            >
              <BookOpenText size={17} />
              Bài đọc (10 bài)
            </Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="practice" className="focus:outline-none">
            <PracticeMode
              sections={dataset.sections}
              questions={dataset.questions}
              answers={answers}
              onSelectAnswer={handleSelectAnswer}
              onResetProgress={handleResetProgress}
              onOpenSourcePage={(pageNumber, label) => setSourceModal({ pageNumber, label })}
            />
          </Tabs.Content>

          <Tabs.Content value="review" className="focus:outline-none">
            <ReviewSheetMode
              sections={dataset.sections}
              questions={dataset.questions}
              onOpenSourcePage={(pageNumber, label) => setSourceModal({ pageNumber, label })}
            />
          </Tabs.Content>

          <Tabs.Content value="reading" className="focus:outline-none">
            <ReadingMode
              readings={dataset.readings}
              onOpenSourcePage={(pageNumber, label) => setSourceModal({ pageNumber, label })}
            />
          </Tabs.Content>
        </Tabs.Root>
      </main>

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
