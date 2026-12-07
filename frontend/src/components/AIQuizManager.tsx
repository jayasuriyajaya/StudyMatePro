import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Clock,
  FileUp,
  Loader2,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react'

const API_URL = 'http://127.0.0.1:8000'

type Question = {
  id: number
  question: string
  options: string[]
  correct_answer: string
  explanation: string
}

type QuizResponse = {
  status: string
  total_questions: number
  questions: Question[]
}

type SourceType = 'syllabus' | 'material'

type SavedExam = {
  questions: Question[]
  answers: Record<number, string>
  currentQuestion: number
  secondsLeft: number
  examStarted: boolean
  submitted: boolean
}

export default function AIQuizManager() {
  const [source, setSource] = useState<SourceType>('syllabus')
  const [subject, setSubject] = useState('Web Design and Development')
  const [unit, setUnit] = useState('Unit 1 - Introduction to Web Technologies and HTML')
  const [topic, setTopic] = useState('Introduction to Web Development')
  const [difficulty, setDifficulty] = useState('Medium')
  const [questionCount, setQuestionCount] = useState(5)

  const [file, setFile] = useState<File | null>(null)
  const [materialId, setMaterialId] = useState('')
  const [uploading, setUploading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [examStarted, setExamStarted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [, setExamRestored] = useState(false)

  const score = questions.filter(
    question => answers[question.id] === question.correct_answer
  ).length

  const answeredCount = Object.keys(answers).length
  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0

  useEffect(() => {
    if (!examStarted || submitted) return

    const timer = window.setInterval(() => {
      setSecondsLeft(current => {
        if (current <= 1) {
          window.clearInterval(timer)
          setSubmitted(true)
          return 0
        }
        return current - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [examStarted, submitted])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remaining = seconds % 60
    return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
  }

  const uploadMaterial = async () => {
    if (!file) {
      setError('Please select a study material first.')
      return false
    }

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_URL}/api/materials/upload`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Material upload failed.')
      }

      setMaterialId(data.material_id)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
      return false
    } finally {
      setUploading(false)
    }
  }

  const generateQuiz = async () => {
    setGenerating(true)
    setError('')

    try {
      let response: Response

      if (source === 'material') {
        let id = materialId

        if (!id) {
            if (!file) {
                throw new Error('Please select a study material first.')
            }

            const formData = new FormData()
            formData.append('file', file)

            const uploadResponse = await fetch(`${API_URL}/api/materials/upload`, {
                method: 'POST',
                body: formData,
            })

            const uploadData = await uploadResponse.json()

            if (!uploadResponse.ok) {
                throw new Error(uploadData.detail || 'Material upload failed.')
            }

            id = uploadData.material_id
            setMaterialId(id)
        }

        // Read the ID from the upload response if it was just uploaded.
        if (!id) {
          throw new Error('Please upload your material again.')
        }

        response = await fetch(
          `${API_URL}/api/quiz/generate-from-material`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              material_id: id,
              question_count: questionCount,
              difficulty,
            }),
          }
        )
      } else {
        response = await fetch(`${API_URL}/api/quiz/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject,
            unit,
            topic,
            question_count: questionCount,
            difficulty,
          }),
        })
      }

      const data: QuizResponse & { detail?: string } = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Quiz generation failed.')
      }

      if (!data.questions?.length) {
        throw new Error('The AI did not return any questions.')
      }

      setQuestions(data.questions)
      setAnswers({})
      setCurrentQuestion(0)
      setSubmitted(false)
      setExamStarted(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setGenerating(false)
    }
  }

  const startExam = () => {
    setSecondsLeft(questions.length * 60)
    setCurrentQuestion(0)
    setExamStarted(true)
    setSubmitted(false)
  }

  const submitExam = () => {
  const unansweredCount = questions.filter(
    question => answers[question.id] === undefined
  ).length

  const message =
    unansweredCount > 0
      ? `You have ${unansweredCount} unanswered question(s).\n\nAre you sure you want to submit?`
      : 'You have answered all questions. Are you sure you want to submit?'

  if (!window.confirm(message)) return

  localStorage.removeItem('studymate_active_exam')

  setExamStarted(false)
  setSubmitted(true)
  setExamRestored(false)
}

  const resetQuiz = () => {
    setQuestions([])
    setAnswers({})
    setCurrentQuestion(0)
    setExamStarted(false)
    setSubmitted(false)
    setSecondsLeft(0)
    setError('')
  }

  
  // Restore an unfinished examination when the page is reopened
  useEffect(() => {
    const saved = localStorage.getItem('studymate_active_exam')

    if (saved) {
      try {
        const exam: SavedExam = JSON.parse(saved)

        if (
          exam.examStarted &&
          !exam.submitted &&
          Array.isArray(exam.questions) &&
          exam.questions.length > 0
        ) {
          setQuestions(exam.questions)
          setAnswers(exam.answers || {})
          setCurrentQuestion(exam.currentQuestion || 0)
          setSecondsLeft(exam.secondsLeft || 0)
          setSubmitted(false)
          setExamStarted(true)
          setExamRestored(true)
        }
      } catch {
        localStorage.removeItem('studymate_active_exam')
      }
    }
  }, [])

  // Automatically save examination progress
  useEffect(() => {
    if (!examStarted || submitted || questions.length === 0) return

    }, [
      questions,
      answers,
      currentQuestion,
      secondsLeft,
      examStarted,
      submitted,
    ])

      
  // Restore an unfinished examination when the page is reopened
  useEffect(() => {
    const saved = localStorage.getItem('studymate_active_exam')

    if (saved) {
      try {
        const exam: SavedExam = JSON.parse(saved)

        if (
          exam.examStarted &&
          !exam.submitted &&
          Array.isArray(exam.questions) &&
          exam.questions.length > 0
        ) {
          setQuestions(exam.questions)
          setAnswers(exam.answers || {})
          setCurrentQuestion(exam.currentQuestion || 0)
          setSecondsLeft(exam.secondsLeft || 0)
          setSubmitted(false)
          setExamStarted(true)
          setExamRestored(true)
        }
      } catch {
        localStorage.removeItem('studymate_active_exam')
      }
    }
  }, [])

  // Automatically save examination progress
  useEffect(() => {
    if (!examStarted || submitted || questions.length === 0) return

    const savedExam: SavedExam = {
      questions,
      answers,
      currentQuestion,
      secondsLeft,
      examStarted,
      submitted,
    }

    localStorage.setItem(
      'studymate_active_exam',
      JSON.stringify(savedExam)
    )
  }, [
    questions,
    answers,
    currentQuestion,
    secondsLeft,
    examStarted,
    submitted,
  ])

  // Dedicated examination screen
  if (examStarted && !submitted) {
    const question = questions[currentQuestion]

    return (

      <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-slate-50">
        <header className="flex items-center justify-between bg-[#10264a] px-5 py-4 text-white sm:px-8">
          <div>
            <h1 className="text-lg font-bold">StudyMate Pro Exam</h1>
            <p className="text-xs text-blue-200">AI-generated mock examination</p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
            <Clock size={18} />
            <span className="font-mono font-bold">{formatTime(secondsLeft)}</span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">
              QUESTION {currentQuestion + 1} OF {questions.length}
            </span>
            <span className="text-sm font-medium text-blue-700">
              {answeredCount} answered
            </span>
          </div>

          <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: `${((currentQuestion + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="mb-7 text-xl font-bold leading-relaxed text-slate-900 sm:text-2xl">
              {question.question}
            </h2>

            <div className="space-y-3">
              {question.options.map((option, index) => {
                const selected = answers[question.id] === option

                return (
                  <button
                    key={index}
                    onClick={() =>
                      setAnswers(previous => ({
                        ...previous,
                        [question.id]: option,
                      }))
                    }
                    className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                      selected
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                      selected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="font-medium">{option}</span>
                  </button>
                )
              })}
            </div>
          </section>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              disabled={currentQuestion === 0}
              onClick={() => setCurrentQuestion(value => value - 1)}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 disabled:opacity-40"
            >
              <ArrowLeft size={18} /> Previous
            </button>

            {currentQuestion < questions.length - 1 ? (
              <button
                onClick={() => setCurrentQuestion(value => value + 1)}
                className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Next <ArrowRight size={18} />
              </button>
            ) : (
              <button
                onClick={submitExam}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                <Send size={18} /> Submit exam
              </button>
            )}
          </div>

          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-4 font-bold text-slate-800">Question navigator</h3>
            <div className="flex flex-wrap gap-2">
              {questions.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentQuestion(index)}
                  className={`h-10 w-10 rounded-lg text-sm font-bold ${
                    currentQuestion === index
                      ? 'bg-blue-700 text-white'
                      : answers[item.id]
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>
    )
  }

  // Results screen
  if (submitted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-5 sm:p-8">
        <div className="rounded-2xl bg-[#10264a] p-8 text-center text-white">
          <CheckCircle2 className="mx-auto mb-3" size={42} />
          <h1 className="text-2xl font-bold">Examination completed!</h1>
          <p className="mt-2 text-blue-200">Here is your performance summary.</p>
          <p className="mt-5 text-5xl font-extrabold">{percentage}%</p>
          <p className="mt-2 text-blue-200">Your final score</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border bg-white p-4 text-center">
            <p className="text-2xl font-bold text-slate-900">{score}</p>
            <p className="text-xs text-slate-500">Correct</p>
          </div>
          <div className="rounded-xl border bg-white p-4 text-center">
            <p className="text-2xl font-bold text-red-600">{questions.length - score}</p>
            <p className="text-xs text-slate-500">Incorrect / skipped</p>
          </div>
          <div className="rounded-xl border bg-white p-4 text-center">
            <p className="text-2xl font-bold text-slate-900">{questions.length}</p>
            <p className="text-xs text-slate-500">Total questions</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-slate-900">Answer review</h2>

        {questions.map((question, index) => {
          const isCorrect = answers[question.id] === question.correct_answer

          return (
            <div key={question.id} className="rounded-xl border bg-white p-5">
              <div className="mb-3 flex items-start gap-2">
                {isCorrect
                  ? <CheckCircle2 className="mt-1 shrink-0 text-emerald-600" />
                  : <XCircle className="mt-1 shrink-0 text-red-500" />}
                <h3 className="font-semibold text-slate-900">
                  {index + 1}. {question.question}
                </h3>
              </div>

              <p className="text-sm text-slate-600">
                Your answer: {answers[question.id] || 'Not answered'}
              </p>
              <p className="mt-2 text-sm font-semibold text-emerald-700">
                Correct answer: {question.correct_answer}
              </p>
              <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm leading-relaxed text-blue-900">
                <strong>Explanation:</strong> {question.explanation}
              </p>
            </div>
          )
        })}

        <button
          onClick={resetQuiz}
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
        >
          <RotateCcw size={18} /> Generate another quiz
        </button>
      </div>
    )
  }

  // Quiz preparation screen
  return (
    <div className="mx-auto max-w-5xl space-y-7 p-4 sm:p-8">
      <div>
        <div className="mb-2 flex items-center gap-2 text-blue-700">
          <BrainCircuit size={24} />
          <span className="text-sm font-bold uppercase tracking-wider">
            AI-powered learning
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Mock Tests</h1>
        <p className="mt-2 text-slate-500">
          Generate your own MCA practice examination using local AI.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="mb-5 text-lg font-bold text-slate-900">
          Choose your quiz source
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => setSource('syllabus')}
            className={`rounded-xl border p-4 text-left ${
              source === 'syllabus'
                ? 'border-blue-600 bg-blue-50'
                : 'border-slate-200'
            }`}
          >
            <BookOpen className="mb-3 text-blue-700" size={24} />
            <p className="font-bold text-slate-900">MCA syllabus</p>
            <p className="mt-1 text-sm text-slate-500">
              Generate questions from a subject and topic.
            </p>
          </button>

          <button
            onClick={() => setSource('material')}
            className={`rounded-xl border p-4 text-left ${
              source === 'material'
                ? 'border-blue-600 bg-blue-50'
                : 'border-slate-200'
            }`}
          >
            <FileUp className="mb-3 text-blue-700" size={24} />
            <p className="font-bold text-slate-900">Uploaded materials</p>
            <p className="mt-1 text-sm text-slate-500">
              Generate questions from your own notes.
            </p>
          </button>
        </div>

        {source === 'syllabus' ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">
              Subject
              <select
                value={subject}
                onChange={event => setSubject(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 font-normal"
              >
                <option>Web Design and Development</option>
                <option>Advanced Data Structures and Algorithms using Python</option>
                <option>Advanced Database Technologies</option>
                <option>Python Programming</option>
                <option>Applied Modern Technologies</option>
                <option>Digital IT Technologies</option>
              </select>
            </label>

            <label className="text-sm font-semibold text-slate-700">
              Unit
              <select
                value={unit}
                onChange={event => setUnit(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 font-normal"
              >
                {[1, 2, 3, 4, 5].map(number => (
                  <option key={number}>Unit {number} - Introduction</option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Topic
              <input
                value={topic}
                onChange={event => setTopic(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 p-3 font-normal"
                placeholder="Enter your topic"
              />
            </label>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border-2 border-dashed border-slate-300 p-6">
            <FileUp className="mx-auto mb-3 text-blue-700" size={32} />
            <p className="text-center font-semibold text-slate-800">
              Select your study material
            </p>
            <p className="mb-4 mt-1 text-center text-sm text-slate-500">
              PDF, PPTX, DOCX or TXT · Maximum 25 MB
            </p>
            <input
              type="file"
              accept=".pdf,.pptx,.docx,.txt"
              onChange={event => {
                setFile(event.target.files?.[0] || null)
                setMaterialId('')
              }}
              className="block w-full text-sm"
            />
            {file && (
              <p className="mt-3 text-sm font-medium text-emerald-700">
                Selected: {file.name}
              </p>
            )}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Number of questions
            <select
              value={questionCount}
              onChange={event => setQuestionCount(Number(event.target.value))}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 font-normal"
            >
              {[5, 10, 15, 20].map(count => (
                <option key={count} value={count}>{count} questions</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-semibold text-slate-700">
            Difficulty
            <select
              value={difficulty}
              onChange={event => setDifficulty(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 font-normal"
            >
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </label>
        </div>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={generateQuiz}
          disabled={generating || uploading}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#173b70] px-6 py-4 font-bold text-white transition hover:bg-[#10264a] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {generating || uploading
            ? <><Loader2 className="animate-spin" size={20} /> Generating with AI...</>
            : <><BrainCircuit size={20} /> Generate Quiz with AI</>}
        </button>
      </div>

      {questions.length > 0 && !examStarted && !submitted && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <CheckCircle2 className="mb-2 text-emerald-700" size={28} />
          <h2 className="text-lg font-bold text-emerald-900">
            Your quiz is ready!
          </h2>
          <p className="mt-1 text-sm text-emerald-800">
            {questions.length} questions generated successfully.
            You will have one minute per question.
          </p>
          <button
            onClick={startExam}
            className="mt-4 rounded-lg bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
          >
            Start examination
          </button>
        </div>
      )}
    </div>
  )
}
