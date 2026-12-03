import type { AnswerRecord, StudyQuestion } from '@/types/nn3'

export type SmartFilter = 'all' | 'unanswered' | 'wrong' | 'flagged'

export interface FilterOptions {
  sectionId: string
  search: string
  smart?: SmartFilter
  onlyWrong?: boolean
  answers: AnswerRecord
  flaggedIds?: string[]
}

export interface StudyStats {
  totalMcq: number
  answered: number
  correct: number
  wrong: number
  accuracyPercent: number
}

export function getSourcePageUrl(pageNumber: number, baseUrl = import.meta.env.BASE_URL): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  const padded = String(pageNumber).padStart(2, '0')
  return `${normalizedBase}source-pages/page-${padded}.png`
}

export function filterQuestions(
  questions: StudyQuestion[],
  { sectionId, search, smart, onlyWrong, answers, flaggedIds = [] }: FilterOptions,
): StudyQuestion[] {
  const query = search.trim().toLowerCase()
  const activeSmart: SmartFilter = smart ?? (onlyWrong ? 'wrong' : 'all')
  const flagSet = new Set(flaggedIds)

  return questions.filter((q) => {
    if (sectionId !== 'all' && q.sectionId !== sectionId) {
      return false
    }

    if (activeSmart === 'unanswered') {
      if (answers[q.id]) return false
    } else if (activeSmart === 'wrong') {
      if (q.type !== 'mcq') return false
      const chosen = answers[q.id]
      if (!chosen || chosen === q.correctOption) return false
    } else if (activeSmart === 'flagged') {
      if (!flagSet.has(q.id)) return false
    }

    if (query) {
      const inNumber = String(q.number) === query || `câu ${q.number}`.includes(query)
      const inPrompt = q.prompt.toLowerCase().includes(query)
      const inOptions =
        q.type === 'mcq' && q.options.some((opt) => opt.text.toLowerCase().includes(query))
      if (!inNumber && !inPrompt && !inOptions) {
        return false
      }
    }

    return true
  })
}

export function computeStudyStats(questions: StudyQuestion[], answers: AnswerRecord): StudyStats {
  const mcqs = questions.filter((q) => q.type === 'mcq')
  let answered = 0
  let correct = 0
  let wrong = 0

  for (const q of mcqs) {
    const chosen = answers[q.id]
    if (!chosen) continue
    answered += 1
    if (chosen === q.correctOption) {
      correct += 1
    } else {
      wrong += 1
    }
  }

  return {
    totalMcq: mcqs.length,
    answered,
    correct,
    wrong,
    accuracyPercent: answered > 0 ? Math.round((correct / answered) * 100) : 0,
  }
}

export function shuffleQuestions<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
