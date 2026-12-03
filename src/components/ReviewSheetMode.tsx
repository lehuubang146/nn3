import { useMemo, useState } from 'react'
import { Eye, EyeSlash, Image as ImageIcon } from '@phosphor-icons/react'
import type { StudyQuestion, StudySection } from '@/types/nn3'
import { filterQuestions } from '@/lib/study'

interface ReviewSheetModeProps {
  sections: StudySection[]
  questions: StudyQuestion[]
  onOpenSourcePage: (pageNumber: number, label: string) => void
}

export function ReviewSheetMode({
  sections,
  questions,
  onOpenSourcePage,
}: ReviewSheetModeProps) {
  const [sectionId, setSectionId] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [showAnswers, setShowAnswers] = useState(true)

  const filtered = useMemo(
    () =>
      filterQuestions(questions, {
        sectionId,
        search,
        onlyWrong: false,
        answers: {},
      }),
    [questions, sectionId, search],
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E5E5E0] bg-white p-4">
        <select
          value={sectionId}
          onChange={(e) => setSectionId(e.target.value)}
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
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo số câu hoặc chữ Nhật..."
          aria-label="Tìm trong đề cương"
          className="h-9 min-w-[200px] flex-1 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] px-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A5F] focus:outline-none"
        />

        <button
          type="button"
          onClick={() => setShowAnswers((v) => !v)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition ${
            showAnswers
              ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
              : 'border-[#E5E5E0] bg-white text-[#18181B] hover:bg-[#F4F4F0]'
          }`}
        >
          {showAnswers ? <Eye size={15} /> : <EyeSlash size={15} />}
          {showAnswers ? 'Đang hiện đáp án tô đậm' : 'Đang ẩn đáp án'}
        </button>

        <span className="font-mono text-xs font-medium tabular-nums text-[#52525B]">
          {filtered.length} câu
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E5E5E0] bg-white p-8 text-center text-sm text-[#52525B]">
          Không có câu hỏi nào khớp với từ khóa "{search}".
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <article
              key={q.id}
              className="rounded-xl border border-[#E5E5E0] bg-white p-4 sm:p-5"
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#1E3A5F]">
                  Câu {q.number}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenSourcePage(q.pageNumber, `Câu ${q.number}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] px-2.5 py-1 text-xs font-semibold text-[#1E3A5F] transition hover:border-[#1E3A5F]/40 hover:bg-[#1E3A5F]/5"
                >
                  <ImageIcon size={14} />
                  Ảnh gốc (Tr.{q.pageNumber})
                </button>
              </div>

              <p className="font-jp mb-3 text-base font-medium leading-relaxed text-[#18181B]">
                {q.prompt}
              </p>

              {q.type === 'mcq' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {q.options.map((opt) => {
                    const isCorrect = showAnswers && opt.label === q.correctOption
                    return (
                      <div
                        key={opt.label}
                        className={`rounded-lg border px-3 py-2 text-sm ${
                          isCorrect
                            ? 'border-[#15803D] bg-[#F0FDF4] font-bold text-[#14532D]'
                            : 'border-[#F0F0EC] bg-[#FAFAF8] text-[#18181B]'
                        }`}
                      >
                        <span className="font-mono mr-1.5 text-xs">{opt.label}.</span>
                        <span className="font-jp">{opt.text}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
