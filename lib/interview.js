// The model sometimes wraps the list in an object ({ questions: [...] }); accept either.
export function toQuestionList(raw) {
  const parsed = JSON.parse(raw)
  const list = Array.isArray(parsed) ? parsed : Object.values(parsed).find(Array.isArray) || []
  return list.map((q) => ({
    question: q.question ?? q.Question ?? '',
    answer: q.answer ?? q.Answer ?? '',
  }))
}

export function countQuestions(raw) {
  try {
    return toQuestionList(raw).length
  } catch {
    return 0
  }
}

// ratings come back as "7", "7/10" or 7
export function toScore(rating) {
  const n = parseFloat(String(rating ?? ''))
  return Number.isFinite(n) ? n : null
}

export const formatScore = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

/** Latest attempt at each question, in first-asked order. Expects rows sorted oldest first. */
export function latestAnswers(rows) {
  const byQuestion = new Map()
  rows.forEach((r) => byQuestion.set(r.question, r))
  return [...byQuestion.values()]
}

export function averageScore(answers) {
  const scores = answers.map((r) => toScore(r.rating)).filter((n) => n !== null)
  return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null
}

export const yearsLabel = (n) => `${n} ${Number(n) === 1 ? 'year' : 'years'}`
