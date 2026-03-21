import Groq from 'groq-sdk'
import {
  buildLieSystemPrompt,
  buildLieUserPrompt,
  buildVoteSystemPrompt,
  buildVoteUserPrompt,
} from './prompts'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
export const MODEL = 'llama-3.3-70b-versatile'

export async function generateLie(params: {
  question: string
  realAnswer: string
}): Promise<{ lie: string; reasoning: string }> {
  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: buildLieSystemPrompt() },
      { role: 'user', content: buildLieUserPrompt(params.question, params.realAnswer) },
    ],
    response_format: { type: 'json_object' },
    temperature: 1.0,
  })

  const content = response.choices[0]?.message?.content ?? '{}'
  const parsed = JSON.parse(content)
  return {
    lie: parsed.lie ?? 'Unknown',
    reasoning: parsed.reasoning ?? '',
  }
}

export async function generateVote(params: {
  question: string
  answers: { id: string; text: string }[]
}): Promise<{ chosenId: string; reasoning: string }> {
  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: buildVoteSystemPrompt() },
      { role: 'user', content: buildVoteUserPrompt(params.question, params.answers) },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.9,
  })

  const content = response.choices[0]?.message?.content ?? '{}'
  const parsed = JSON.parse(content)
  return {
    chosenId: parsed.chosenId ?? params.answers[0]?.id ?? '',
    reasoning: parsed.reasoning ?? '',
  }
}
