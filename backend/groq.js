// Groq connection
const Groq = require('groq-sdk')

let groq
async function askGroq(system, messages) {

  groq ??= new Groq({ apiKey: process.env.GROQ_API_KEY, maxRetries: 0, timeout: 30000 })

  const result = await groq.chat.completions.create({

    model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
    messages: [{ role: 'system', content: system }, ...messages],
    response_format: { type: 'json_object' },
    reasoning_effort: 'low',
    max_completion_tokens: 2048
  })
  
  return result.choices[0].message.content || ''
}

module.exports = { askGroq }
