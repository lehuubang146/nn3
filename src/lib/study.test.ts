import { describe, expect, it } from 'vitest'
import rawData from '@/data/nn3-data.json'
import type { Nn3Dataset } from '@/types/nn3'
import {
  computeStudyStats,
  filterQuestions,
  getSourcePageUrl,
  shuffleQuestions,
} from '@/lib/study'

const dataset = rawData as Nn3Dataset

describe('NN3 dataset integrity', () => {
  it('contains exact 7 sections, 300 questions, and 10 reading passages', () => {
    expect(dataset.sections).toHaveLength(7)
    expect(dataset.questions).toHaveLength(300)
    expect(dataset.readings).toHaveLength(10)
  })

  it('has 270 MCQ questions with 4 options and 30 reorder questions without options', () => {
    const mcqs = dataset.questions.filter((q) => q.type === 'mcq')
    const reorders = dataset.questions.filter((q) => q.type === 'reorder')
    expect(mcqs).toHaveLength(270)
    expect(reorders).toHaveLength(30)
    for (const q of mcqs) {
      expect(q.options).toHaveLength(4)
      expect(['A', 'B', 'C', 'D']).toContain(q.correctOption)
    }
    for (const q of reorders) {
      expect(q.tokens.length).toBeGreaterThan(0)
    }
  })
})

describe('study helpers', () => {
  it('builds GitHub Pages safe source page URLs', () => {
    expect(getSourcePageUrl(1, '/nn3/')).toBe('/nn3/source-pages/page-01.png')
    expect(getSourcePageUrl(34, '/nn3/')).toBe('/nn3/source-pages/page-34.png')
    expect(getSourcePageUrl(5, '/')).toBe('/source-pages/page-05.png')
  })

  it('filters by section, search query, wrong-only, unanswered, and flagged modes', () => {
    const answers = {
      'q-1': 'B' as const, // wrong (correct is A)
      'q-2': 'D' as const, // right
    }
    const wrongOnly = filterQuestions(dataset.questions, {
      sectionId: 'all',
      search: '',
      smart: 'wrong',
      answers,
    })
    expect(wrongOnly.map((q) => q.id)).toEqual(['q-1'])

    const flaggedOnly = filterQuestions(dataset.questions, {
      sectionId: 'all',
      search: '',
      smart: 'flagged',
      answers,
      flaggedIds: ['q-5', 'q-12'],
    })
    expect(flaggedOnly.map((q) => q.id)).toEqual(['q-5', 'q-12'])

    const unansweredOnly = filterQuestions(dataset.questions, {
      sectionId: 'all',
      search: '',
      smart: 'unanswered',
      answers,
    })
    expect(unansweredOnly).toHaveLength(298)

    const searchByNum = filterQuestions(dataset.questions, {
      sectionId: 'all',
      search: '271',
      smart: 'all',
      answers: {},
    })
    expect(searchByNum.some((q) => q.number === 271)).toBe(true)
  })

  it('computes accurate study stats for MCQ questions', () => {
    const answers = {
      'q-1': 'A' as const, // correct
      'q-2': 'A' as const, // wrong
    }
    const stats = computeStudyStats(dataset.questions, answers)
    expect(stats.totalMcq).toBe(270)
    expect(stats.answered).toBe(2)
    expect(stats.correct).toBe(1)
    expect(stats.wrong).toBe(1)
    expect(stats.accuracyPercent).toBe(50)
  })

  it('shuffles without mutating original array', () => {
    const subset = dataset.questions.slice(0, 10)
    const shuffled = shuffleQuestions(subset)
    expect(shuffled).toHaveLength(10)
    expect(subset[0].id).toBe('q-1')
  })
})
