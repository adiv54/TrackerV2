// Run with: npm run example
const { planSemester } = require('./advisor')

const courses = [
  { id: 'CSC116', code: 'CSC 116', title: 'Intro to Computing - Java', credits: 3, prerequisites: [] },
  { id: 'MA141', code: 'MA 141', title: 'Calculus I', credits: 4, prerequisites: [] },
  { id: 'MA241', code: 'MA 241', title: 'Calculus II', credits: 4, prerequisites: ['MA141'] },
  { id: 'CSC216', code: 'CSC 216', title: 'Software Development Fundamentals', credits: 3, prerequisites: ['CSC116'] },
  { id: 'CSC316', code: 'CSC 316', title: 'Data Structures and Algorithms', credits: 3, prerequisites: ['CSC216'] }
]

planSemester({ courses, completedIds: ['CSC116', 'MA141'], question: 'What should I take next semester?' })
  .then(plan => console.log(JSON.stringify(plan, null, 2)))
  .catch(err => { console.error(err.message); process.exitCode = 1 })
