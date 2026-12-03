export type OptionLabel = 'A' | 'B' | 'C' | 'D'

export interface QuestionOption {
  label: OptionLabel
  text: string
}

export interface McqQuestion {
  id: string
  number: number
  sectionId: string
  type: 'mcq'
  prompt: string
  options: QuestionOption[]
  correctOption: OptionLabel
  pageNumber: number
}

export interface ReorderQuestion {
  id: string
  number: number
  sectionId: string
  type: 'reorder'
  prompt: string
  tokens: string[]
  pageNumber: number
}

export type StudyQuestion = McqQuestion | ReorderQuestion

export interface StudySection {
  id: string
  number: number
  title: string
  note: string | null
}

export interface ReadingPassage {
  id: string
  number: number
  title: string
  content: string
  pageNumber: number
}

export interface Nn3Dataset {
  meta: {
    title: string
    subtitle: string
    note: string
    totalPages: number
  }
  sections: StudySection[]
  questions: StudyQuestion[]
  readings: ReadingPassage[]
}

export type AnswerRecord = Record<string, OptionLabel>
