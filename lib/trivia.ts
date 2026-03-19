import he from 'he'

const OPENTDB_URL = 'https://opentdb.com/api.php'

export async function fetchQuestion(
  difficulty: 'easy' | 'medium' | 'hard' = 'medium',
  category?: number
): Promise<{ question: string; realAnswer: string; category: string; difficulty: string }> {
  const params = new URLSearchParams({
    amount: '1',
    type: 'multiple',
    difficulty,
    ...(category ? { category: String(category) } : {}),
  })

  const res = await fetch(`${OPENTDB_URL}?${params}`, { cache: 'no-store' })
  const data = await res.json()

  if (data.response_code !== 0 || !data.results?.length) {
    throw new Error(`OpenTDB error: ${data.response_code}`)
  }

  const q = data.results[0]
  return {
    question: he.decode(q.question),
    realAnswer: he.decode(q.correct_answer),
    category: he.decode(q.category),
    difficulty: q.difficulty,
  }
}
