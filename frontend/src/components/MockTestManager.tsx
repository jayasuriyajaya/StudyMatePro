
import { useEffect, useState } from 'react'
import {
  Plus, BookOpen, Clock, FileQuestion, Trash2,
  X, Save, CheckCircle2, ClipboardList
} from 'lucide-react'

type Question = {
  id: string
  text: string
  options: string[]
  correctAnswer: number
  explanation: string
}

type Quiz = {
  id: string
  title: string
  subject: string
  duration: number
  questions: Question[]
  createdAt: string
}

const subjects = [
  'Web Design and Development',
  'Advanced Data Structures and Algorithms using Python',
  'Advanced Database Technologies',
  'Python Programming',
  'Applied Modern Technologies',
  'Digital IT Technologies'
]

const DB_NAME = 'StudyMateProQuiz'
const STORE_NAME = 'quizzes'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function loadQuizzes(): Promise<Quiz[]> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly')
      .objectStore(STORE_NAME).getAll()

    request.onsuccess = () => {
      resolve(request.result as Quiz[])
      db.close()
    }

    request.onerror = () => {
      reject(request.error)
      db.close()
    }
  })
}

async function saveQuiz(quiz: Quiz): Promise<void> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(quiz)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }

    transaction.onerror = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

async function deleteQuiz(id: string): Promise<void> {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(id)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }

    transaction.onerror = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

export default function MockTestManager() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')

  const [quizTitle, setQuizTitle] = useState('')
  const [subject, setSubject] = useState(subjects[0])
  const [duration, setDuration] = useState(30)

  const [questions, setQuestions] = useState<Question[]>([])
  const [questionText, setQuestionText] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctAnswer, setCorrectAnswer] = useState(0)
  const [explanation, setExplanation] = useState('')

  useEffect(() => {
    loadQuizzes()
      .then(setQuizzes)
      .catch(() => setMessage('Could not load quizzes.'))
      .finally(() => setLoading(false))
  }, [])

  function resetForm() {
    setQuizTitle('')
    setSubject(subjects[0])
    setDuration(30)
    setQuestions([])
    setQuestionText('')
    setOptions(['', '', '', ''])
    setCorrectAnswer(0)
    setExplanation('')
    setShowForm(false)
  }

  function addQuestion() {
    if (!questionText.trim()) {
      setMessage('Enter your question.')
      return
    }

    if (options.some(option => !option.trim())) {
      setMessage('Please fill all four answer options.')
      return
    }

    const question: Question = {
      id: crypto.randomUUID(),
      text: questionText.trim(),
      options: options.map(option => option.trim()),
      correctAnswer,
      explanation: explanation.trim(),
    }

    setQuestions(previous => [...previous, question])
    setQuestionText('')
    setOptions(['', '', '', ''])
    setCorrectAnswer(0)
    setExplanation('')
    setMessage('Question added to your quiz.')
  }

  function removeQuestion(id: string) {
    setQuestions(previous => previous.filter(question => question.id !== id))
  }

  async function createQuiz() {
    if (!quizTitle.trim()) {
      setMessage('Enter a quiz title.')
      return
    }

    if (questions.length === 0) {
      setMessage('Add at least one question before saving.')
      return
    }

    const quiz: Quiz = {
      id: crypto.randomUUID(),
      title: quizTitle.trim(),
      subject,
      duration,
      questions,
      createdAt: new Date().toISOString(),
    }

    try {
      await saveQuiz(quiz)
      setQuizzes(previous => [quiz, ...previous])
      setMessage('Quiz created successfully.')
      resetForm()
    } catch {
      setMessage('Could not save your quiz.')
    }
  }

  async function handleDelete(quiz: Quiz) {
    if (!window.confirm(`Delete quiz "${quiz.title}"?`)) return

    try {
      await deleteQuiz(quiz.id)
      setQuizzes(previous => previous.filter(item => item.id !== quiz.id))
      setMessage('Quiz deleted successfully.')
    } catch {
      setMessage('Could not delete quiz.')
    }
  }

  const totalQuestions = quizzes.reduce(
    (sum, quiz) => sum + quiz.questions.length, 0
  )

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-9">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-700">Test your knowledge</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Mock Tests & Quizzes
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Create practice quizzes for your MCA semester examinations.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <Plus size={18} /> Create Quiz
        </button>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <span>{message}</span>
          <button onClick={() => setMessage('')} aria-label="Dismiss message">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Quizzes', value: quizzes.length, icon: ClipboardList },
          { label: 'Total Questions', value: totalQuestions, icon: FileQuestion },
          { label: 'Subjects Covered', value: new Set(quizzes.map(q => q.subject)).size, icon: BookOpen },
        ].map(stat => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{stat.label}</span>
                <span className="rounded-xl bg-blue-50 p-2 text-blue-700">
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-bold text-slate-900">Your Quiz Library</h2>
          <p className="mt-1 text-sm text-slate-500">
            Your personally created practice tests.
          </p>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading quizzes...</p>
        ) : quizzes.length === 0 ? (
          <div className="py-12 text-center">
            <ClipboardList size={36} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">No quizzes created yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Create your first MCA practice quiz.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-4 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Create Your First Quiz
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {quizzes.map(quiz => (
              <div key={quiz.id} className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-200 hover:shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <BookOpen size={22} />
                  </div>
                  <button
                    onClick={() => handleDelete(quiz)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete quiz"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <h3 className="mt-4 font-bold text-slate-900">{quiz.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{quiz.subject}</p>

                <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <FileQuestion size={14} /> {quiz.questions.length} Questions
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} /> {quiz.duration} Minutes
                  </span>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                  Created {new Date(quiz.createdAt).toLocaleDateString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Create New Quiz</h2>
                <p className="mt-1 text-sm text-slate-500">Add your quiz details and MCQ questions.</p>
              </div>
              <button onClick={resetForm} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Quiz title</label>
                <input
                  value={quizTitle}
                  onChange={event => setQuizTitle(event.target.value)}
                  placeholder="e.g. DSA Unit 1 Practice Test"
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Subject</label>
                  <select
                    value={subject}
                    onChange={event => setSubject(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    {subjects.map(item => <option key={item}>{item}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Duration (minutes)</label>
                  <input
                    type="number"
                    min="1"
                    max="300"
                    value={duration}
                    onChange={event => setDuration(Math.min(300, Math.max(1, Number(event.target.value))))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">Add MCQ Question</h3>
                  <span className="text-xs text-blue-700">{questions.length} added</span>
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-medium text-slate-700">Question</label>
                  <textarea
                    value={questionText}
                    onChange={event => setQuestionText(event.target.value)}
                    rows={2}
                    placeholder="Enter your question..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="mt-4 space-y-3">
                  {options.map((option, index) => (
                    <div key={index}>
                      <label className="mb-1 block text-xs font-medium text-slate-500">
                        Option {String.fromCharCode(65 + index)}
                      </label>
                      <input
                        value={option}
                        onChange={event => setOptions(previous =>
                          previous.map((item, i) => i === index ? event.target.value : item)
                        )}
                        placeholder={`Enter option ${String.fromCharCode(65 + index)}`}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-medium text-slate-700">Correct answer</label>
                  <select
                    value={correctAnswer}
                    onChange={event => setCorrectAnswer(Number(event.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    {options.map((option, index) => (
                      <option key={index} value={index}>
                        Option {String.fromCharCode(65 + index)} {option ? `— ${option}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-medium text-slate-700">Answer explanation (optional)</label>
                  <textarea
                    value={explanation}
                    onChange={event => setExplanation(event.target.value)}
                    rows={2}
                    placeholder="Explain why this answer is correct..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={addQuestion}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Plus size={17} /> Add Question
                </button>
              </div>

              {questions.length > 0 && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <h3 className="mb-3 font-semibold text-slate-800">Questions in this quiz</h3>
                  <div className="space-y-2">
                    {questions.map((question, index) => (
                      <div key={question.id} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <CheckCircle2 size={17} className="shrink-0 text-green-600" />
                          <span className="truncate text-sm text-slate-700">
                            {index + 1}. {question.text}
                          </span>
                        </div>
                        <button
                          onClick={() => removeQuestion(question.id)}
                          className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Remove question"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={resetForm}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={createQuiz}
                  className="flex-1 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <Save size={16} className="mr-2 inline" /> Save Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
