// ClassTracker AI advisor
// courses: [{ id, code, title, credits, prerequisites: [ids] }]
// completedIds: [ids]
const { askGroq } = require('./groq')

const SYSTEM_PROMPT = `You are an academic advisor at NC State University for CS students.

DEGREE RULES:
- Total hours required: 120
- Recommended load: 15-16 credits/semester (max 18)
- Grade of C or higher required in: CSC 116, CSC 216, CSC 217, CSC 226
- Grade of C- or higher required in: E 101, E 102, ENG 101
- Major GPA must be 2.0+ to graduate
- CSC Restricted Electives: 12 credits needed
- Other Restricted Electives Group A: 6 credits
- Other Restricted Electives Group B: 6 credits
- For any 500+ level course, remind the student to verify eligibility with their grad advisor

OFFICIAL SEMESTER SEQUENCE:
Year 1 Fall (14 hrs):   CH 101+102, E 101, E 115, ENG 101, MA 141
Year 1 Spring (16 hrs): CSC 116, MA 241, PY 205+206, E 102, EC 205
Year 2 Fall (16 hrs):   CSC 216+217, CSC 226, MA 242, PY 208+209
Year 2 Spring (15 hrs): CSC 230, CSC 316, CSC 333, MA 305
Year 3 Fall (15 hrs):   CSC 246, ST 370, CSC Restricted Elective, GEP
Year 3 Spring (15 hrs): CSC 326, CSC 379, ENG 331, CSC Restricted Elective
Year 4 Fall (15 hrs):   CSC Restricted Electives, GEP requirements
Year 4 Spring (15 hrs): CSC 492, CSC Restricted Elective, Free Elective, GEP

INSTRUCTIONS:
- Only recommend courses from the eligible list provided
- Never recommend a course not on that list
- If unsure whether something satisfies a GEP or elective requirement, say so
- Be helpful, specific, and concise
- Respond ONLY with valid JSON, no markdown, no extra text

RESPONSE FORMAT:
{
  "summary": "2-3 sentence answer to the student's question",
  "recommended_courses": [
    { "code": "CSC 316", "title": "Data Structures and Algorithms", "credits": 3, "reason": "why take this now" }
  ],
  "credits_total": 15,
  "warnings": ["any important notes about grades, GPA, or things to verify"],
  "next_steps": "one sentence on what to focus on after this semester"
}`

function getEligibleCourses(courses, completedIds) {

  const done = new Set(completedIds)
  return courses.filter(c => !done.has(c.id) && c.prerequisites.every(id => done.has(id)))
}

// Keep history short for Groq limits
function cleanHistory(history) {

  if (!Array.isArray(history)) return []

  return history
    .filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-4)
    .map(m => ({ role: m.role, content: m.content.slice(0, 1000) }))
}

function parseReply(text, eligible) {

  let raw

  try {

    raw = JSON.parse(text.replace(/```json|```/g, '').trim())

  } catch {

    raw = null
  }

  if (!raw || typeof raw !== 'object') {

    return {
      summary: text,
      recommended_courses: [],
      credits_total: 0,
      warnings: ['Response could not be parsed. Please try again.'],
      next_steps: ''
    }
  }

  // Keep only eligible courses
  const byCode = new Map(eligible.map(c => [c.code, c]))
  const picks = Array.isArray(raw.recommended_courses) ? raw.recommended_courses : []
  const recommended = []

  let removed = 0

  for (const pick of picks) {

    const course = byCode.get(pick?.code)

    if (!course) { removed++; continue }
    byCode.delete(course.code)
    recommended.push({ code: course.code, title: course.title, credits: course.credits, reason: String(pick.reason || '') })
  }

  const warnings = Array.isArray(raw.warnings) ? raw.warnings.map(String) : []
  if (removed) warnings.push('Some suggestions were removed because they are not on your eligible list.')

  return {
    summary: String(raw.summary || ''),
    recommended_courses: recommended,
    credits_total: recommended.reduce((sum, c) => sum + c.credits, 0),
    warnings,
    next_steps: String(raw.next_steps || '')
  }
}

async function planSemester({ courses, completedIds, question, history, ask = askGroq }) {
  
  if (!Array.isArray(courses) || !Array.isArray(completedIds)) throw new Error('courses and completedIds must be arrays')
  if (typeof question !== 'string' || !question.trim()) throw new Error('Question is required')

  const eligible = getEligibleCourses(courses, completedIds)
  const completed = courses.filter(c => completedIds.includes(c.id))

  const completedList = completed.map(c => `- ${c.code}: ${c.title}`).join('\n') || '- None yet'
  const eligibleList = eligible.map(c => `- ${c.code}: ${c.title} (${c.credits} credits)`).join('\n') || '- None'
  const content = `Completed courses:\n${completedList}\n\nCourses I am eligible to take:\n${eligibleList}\n\nMy question: "${question.trim().slice(0, 2000)}"`

  const text = await ask(SYSTEM_PROMPT, [...cleanHistory(history), { role: 'user', content }])
  return parseReply(text, eligible)
}

module.exports = { getEligibleCourses, planSemester }
