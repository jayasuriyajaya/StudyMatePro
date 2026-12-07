
import { useMemo, useState } from 'react'
import {
  BookOpen, Plus, Search, Pencil, Trash2,
  ChevronDown, ChevronRight, CheckCircle2,
  Circle, Layers, X, Save
} from 'lucide-react'

type Topic = {
  id: number
  name: string
  completed: boolean
}

type Unit = {
  id: number
  name: string
  topics: Topic[]
}

type Subject = {
  id: number
  name: string
  code: string
  description: string
  units: Unit[]
}

const initialSubjects: Subject[] = [
  {
    id: 1,
    name: 'Web Design and Development',
    code: '25CA101',
    description: 'Web design and development principles.',
    units: [
      {
        id: 11,
        name: 'Unit 1 - Introduction to Web Technologies and HTML',
        topics: [
          { id: 111, name: 'Introduction to Web Development', completed: true },
          { id: 112, name: 'HTML Fundamentals', completed: true },
          { id: 113, name: 'Document Object Model', completed: false },
          { id: 114, name: 'HTML Page Structure', completed: false },
          { id: 115, name: 'Web Technologies', completed: false },
        ],
      },
      {
        id: 12,
        name: 'Unit 2 - Introduction to CSS',
        topics: [
          { id: 121, name: 'CSS Fundamentals', completed: false },
          { id: 122, name: 'CSS Styling', completed: false },
          { id: 123, name: 'Advanced CSS Selectors', completed: false },
          { id: 124, name: 'CSS Effects and Navigation', completed: false },
        ],
      },
    ],
  },
  {
    id: 2,
    name: 'Advanced Data Structures and Algorithms using Python',
    code: '25CA102',
    description: 'Data Structures, Algorithms and Principles.',
    units: [
      {
        id: 21,
        name: 'Unit 1 - Matrices',
        topics: [
          { id: 211, name: 'Matrix Operations', completed: false },
          { id: 212, name: 'Determinants', completed: false },
        ],
      },
      {
        id: 22,
        name: 'Unit 2 - Introduction to CSS',
        topics: [
          { id: 221, name: 'CSS Fundamentals', completed: false },
        ],
      },
    ],
  },
  {
    id: 3,
    name: 'Advanced Database Technologies',
    code: '25CA103',
    description: 'Database design, SQL and normalization.',
    units: [
      {
        id: 31,
        name: 'Unit 1 - SQL Introduction and Normalization',
        topics: [
          { id: 311, name: 'SQL Commands', completed: false },
          { id: 312, name: 'Join Operations', completed: false },
          { id: 313, name: 'Subqueries', completed: false },
          { id: 314, name: 'Integrity Constraints', completed: false },
          { id: 315, name: 'Normalization Concepts', completed: false },
          { id: 316, name: 'Advanced Normal Forms', completed: false },
        ],
      },
      {
        id: 32,
        name: 'Unit 2 - Introduction to MangoDB',
        topics: [
          { id: 321, name: 'Introduction to MangoDB', completed: false },
          { id: 322, name: 'MangoDB Data Modeling', completed: false },
          { id: 323, name: 'Installation and Configuration', completed: false },
          { id: 324, name: 'JSON and BSON', completed: false },
          { id: 325, name: ' CRUD Operations', completed: false },
          { id: 326, name: 'Querying Data', completed: false },
        ],
      },
    ],
  },
  {
    id: 4,
    name: 'Python Programming',
    code: '25CA104',
    description: 'Modern web development technologies.',
    units: [
      {
        id: 41,
        name: 'Unit 1 - Introduction to Python',
        topics: [
          { id: 411, name: 'Introduction to Python Programming', completed: false },
          { id: 412, name: 'Python Syntax and Basics', completed: false },
          { id: 413, name: 'Data Types', completed: false },
          { id: 414, name: 'Operators and Expressions', completed: false },
        ],
      },
      {
        id: 42,
        name: 'Unit 2 - Control Flow and Functions',
        topics: [
          { id: 421, name: 'Conditional Statements', completed: false },
          { id: 422, name: 'Loops', completed: false },
          { id: 423, name: 'Loop Manipulation', completed: false },
          { id: 424, name: 'Introduction to Functions', completed: false },
        ],
      },
    ],
  },
  {
    id: 5,
    name: 'Applied Modern Technologies',
    code: '25CA105',
    description: 'Modern web development technologies.',
    units: [
      {
        id: 51,
        name: 'Unit 1 - AI and Big Data',
        topics: [
          { id: 511, name: 'Understanding AI and Its Applications', completed: false },
          { id: 512, name: 'Applications of AI', completed: false },
          { id: 513, name: 'Machine Learning', completed: false },
          { id: 514, name: 'Deep Learning', completed: false },
        ],
      },
      {
        id: 52,
        name: 'Unit 2 - Cloud Computing Fundamentals',
        topics: [
          { id: 521, name: 'Introduction to Cloud Computing', completed: false },
          { id: 522, name: 'Cloud Computing Models', completed: false },
          { id: 523, name: 'Components of Cloud Computing', completed: false },
          { id: 524, name: 'Cloud Storage and Content Delivery Networks', completed: false },
        ],
      }
    ],
  },
  {
    id: 6,
    name: 'Digital IT Technologies',
    code: '25FC103',
    description: 'Modern web development technologies.',
    units: [
      {
        id: 61,
        name: 'Unit 1 - Web Fundamentals',
        topics: [
          { id: 611, name: 'Understanding Gmail and Writing Email', completed: false },
          { id: 612, name: 'Managing Inbox', completed: false },
          { id: 613, name: 'Personalizing your gmail Experience', completed: false },
          { id: 614, name: 'Introduction to Google Calendar', completed: false },
          { id: 615, name: 'Share with Google Drive', completed: false },
        ],
      },
      {
        id: 62,
        name: 'Unit 2 - Introduction to Google Docs',
        topics: [
          { id: 621, name: 'Compose a Google Doc', completed: false },
          { id: 622, name: 'Enhance and Share your Google Doc', completed: false },
          { id: 623, name: 'Collaborate with Google Docs', completed: false },
          { id: 624, name: 'Managing Data Using Google Sheets', completed: false },
        ],
      },
    ],
  },
]

export default function SubjectManager() {
  const [subjects, setSubjects] = useState(initialSubjects)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(1)

  const [showSubjectForm, setShowSubjectForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [subjectName, setSubjectName] = useState('')
  const [subjectCode, setSubjectCode] = useState('')
  const [description, setDescription] = useState('')

  const [unitName, setUnitName] = useState('')
  const [topicName, setTopicName] = useState('')
  const [addingUnit, setAddingUnit] = useState(false)
  const [addingTopic, setAddingTopic] = useState<number | null>(null)

  const filteredSubjects = useMemo(
    () => subjects.filter(subject =>
      `${subject.name} ${subject.code}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ),
    [subjects, search]
  )

  const getStats = (subject: Subject) => {
    const topics = subject.units.flatMap(unit => unit.topics)
    const completed = topics.filter(topic => topic.completed).length

    return {
      total: topics.length,
      completed,
      progress: topics.length
        ? Math.round(completed / topics.length * 100)
        : 0,
    }
  }

  const totalTopics = subjects.reduce(
    (sum, subject) => sum + getStats(subject).total, 0
  )

  const completedTopics = subjects.reduce(
    (sum, subject) => sum + getStats(subject).completed, 0
  )

  function resetSubjectForm() {
    setSubjectName('')
    setSubjectCode('')
    setDescription('')
    setEditingId(null)
    setShowSubjectForm(false)
  }

  function saveSubject() {
    if (!subjectName.trim() || !subjectCode.trim()) return

    if (editingId !== null) {
      setSubjects(old => old.map(subject =>
        subject.id === editingId
          ? {
              ...subject,
              name: subjectName.trim(),
              code: subjectCode.trim().toUpperCase(),
              description: description.trim(),
            }
          : subject
      ))
    } else {
      const newSubject: Subject = {
        id: Date.now(),
        name: subjectName.trim(),
        code: subjectCode.trim().toUpperCase(),
        description: description.trim(),
        units: [],
      }

      setSubjects(old => [...old, newSubject])
      setSelectedId(newSubject.id)
    }

    resetSubjectForm()
  }

  function editSubject(subject: Subject) {
    setSubjectName(subject.name)
    setSubjectCode(subject.code)
    setDescription(subject.description)
    setEditingId(subject.id)
    setShowSubjectForm(true)
  }

  function deleteSubject(id: number) {
    if (!window.confirm('Are you sure you want to delete this subject?')) {
      return
    }

    setSubjects(old => old.filter(subject => subject.id !== id))

    if (selectedId === id) {
      setSelectedId(null)
    }
  }

  function addUnit() {
    if (!unitName.trim() || selectedId === null) return

    setSubjects(old => old.map(subject =>
      subject.id === selectedId
        ? {
            ...subject,
            units: [
              ...subject.units,
              {
                id: Date.now(),
                name: unitName.trim(),
                topics: [],
              },
            ],
          }
        : subject
    ))

    setUnitName('')
    setAddingUnit(false)
  }

  function addTopic(unitId: number) {
    if (!topicName.trim() || selectedId === null) return

    setSubjects(old => old.map(subject =>
      subject.id === selectedId
        ? {
            ...subject,
            units: subject.units.map(unit =>
              unit.id === unitId
                ? {
                    ...unit,
                    topics: [
                      ...unit.topics,
                      {
                        id: Date.now(),
                        name: topicName.trim(),
                        completed: false,
                      },
                    ],
                  }
                : unit
            ),
          }
        : subject
    ))

    setTopicName('')
    setAddingTopic(null)
  }

  function toggleTopic(unitId: number, topicId: number) {
    setSubjects(old => old.map(subject =>
      subject.id === selectedId
        ? {
            ...subject,
            units: subject.units.map(unit =>
              unit.id === unitId
                ? {
                    ...unit,
                    topics: unit.topics.map(topic =>
                      topic.id === topicId
                        ? { ...topic, completed: !topic.completed }
                        : topic
                    ),
                  }
                : unit
            ),
          }
        : subject
    ))
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-7 lg:p-9">

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            SEMESTER MANAGEMENT
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            My Subjects
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Organize your syllabus and track your learning progress.
          </p>
        </div>

        <button
          onClick={() => {
            resetSubjectForm()
            setShowSubjectForm(true)
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#173b70] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <Plus size={17} /> Add Subject
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Subjects', value: subjects.length, icon: BookOpen },
          { label: 'Total Topics', value: totalTopics, icon: Layers },
          { label: 'Completed Topics', value: completedTopics, icon: CheckCircle2 },
        ].map(stat => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">{stat.label}</p>
                <Icon size={20} className="text-blue-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          )
        })}
      </section>

      {showSubjectForm && (
        <section className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {editingId !== null ? 'Edit Subject' : 'Create New Subject'}
            </h2>
            <button onClick={resetSubjectForm} aria-label="Close form">
              <X size={19} className="text-slate-500" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600">
              Subject Name *
              <input
                value={subjectName}
                onChange={e => setSubjectName(e.target.value)}
                placeholder="Example: Computer Networks"
                className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500"
              />
            </label>

            <label className="text-xs font-semibold text-slate-600">
              Subject Code *
              <input
                value={subjectCode}
                onChange={e => setSubjectCode(e.target.value)}
                placeholder="Example: MCA105"
                className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500"
              />
            </label>

            <label className="text-xs font-semibold text-slate-600 md:col-span-2">
              Description
              <input
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Short subject description"
                className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={saveSubject}
              disabled={!subjectName.trim() || !subjectCode.trim()}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
            >
              <Save size={16} /> Save Subject
            </button>
            <button
              onClick={resetSubjectForm}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600"
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      <section className="relative">
        <Search size={17} className="absolute left-3 top-3 text-slate-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search subjects by name or code..."
          className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {filteredSubjects.map(subject => {
          const stats = getStats(subject)
          const selected = selectedId === subject.id

          return (
            <article
              key={subject.id}
              className={`overflow-hidden rounded-xl border bg-white shadow-sm ${
                selected ? 'border-blue-300' : 'border-slate-200'
              }`}
            >
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                      <BookOpen size={21} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        {subject.code}
                      </span>
                      <h2 className="mt-1 text-sm font-bold text-slate-800">
                        {subject.name}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {subject.description || 'No description added'}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => editSubject(subject)}
                      aria-label="Edit subject"
                      className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => deleteSubject(subject.id)}
                      aria-label="Delete subject"
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex justify-between text-xs">
                  <span className="text-slate-500">
                    {stats.completed} / {stats.total} topics completed
                  </span>
                  <strong className="text-slate-800">
                    {stats.progress}%
                  </strong>
                </div>

                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${stats.progress}%` }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs text-slate-400">
                    {subject.units.length} units
                  </span>
                  <button
                    onClick={() => setSelectedId(selected ? null : subject.id)}
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    {selected ? 'Hide Syllabus' : 'View Syllabus'}
                    {selected ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </button>
                </div>
              </div>

              {selected && (
                <div className="border-t border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-800">
                      Unit-wise Syllabus
                    </h3>
                    <button
                      onClick={() => setAddingUnit(true)}
                      className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Plus size={14} /> Add Unit
                    </button>
                  </div>

                  {addingUnit && (
                    <div className="mb-4 flex flex-wrap gap-2">
                      <input
                        value={unitName}
                        onChange={e => setUnitName(e.target.value)}
                        placeholder="Enter unit name"
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-blue-400"
                      />
                      <button
                        onClick={addUnit}
                        disabled={!unitName.trim()}
                        className="rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white disabled:opacity-40"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setAddingUnit(false)
                          setUnitName('')
                        }}
                        aria-label="Cancel adding unit"
                        className="rounded-lg p-2 text-slate-500"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  )}

                  {subject.units.length === 0 && (
                    <p className="py-5 text-center text-xs text-slate-400">
                      No units yet. Add your first syllabus unit.
                    </p>
                  )}

                  <div className="space-y-4">
                    {subject.units.map((unit, unitIndex) => (
                      <div key={unit.id} className="rounded-lg border border-slate-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-800">
                            {unit.name || `Unit ${unitIndex + 1}`}
                          </h4>
                          <button
                            onClick={() => setAddingTopic(unit.id)}
                            className="flex items-center gap-1 text-[11px] font-semibold text-blue-600"
                          >
                            <Plus size={13} /> Add Topic
                          </button>
                        </div>

                        {addingTopic === unit.id && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <input
                              value={topicName}
                              onChange={e => setTopicName(e.target.value)}
                              placeholder="Enter topic name"
                              className="min-w-0 flex-1 rounded-lg border border-slate-200 p-2 text-xs outline-none focus:border-blue-400"
                            />
                            <button
                              onClick={() => addTopic(unit.id)}
                              disabled={!topicName.trim()}
                              className="rounded-lg bg-blue-600 px-3 text-xs text-white disabled:opacity-40"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setAddingTopic(null)
                                setTopicName('')
                              }}
                              aria-label="Cancel adding topic"
                              className="p-1 text-slate-400"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        )}

                        <div className="mt-3 space-y-3">
                          {unit.topics.map(topic => (
                            <button
                              key={topic.id}
                              onClick={() => toggleTopic(unit.id, topic.id)}
                              className="flex w-full items-center gap-2 text-left"
                            >
                              {topic.completed
                                ? <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
                                : <Circle size={16} className="shrink-0 text-slate-300" />
                              }
                              <span className={`text-xs ${
                                topic.completed
                                  ? 'text-slate-400 line-through'
                                  : 'text-slate-600'
                              }`}>
                                {topic.name}
                              </span>
                            </button>
                          ))}
                          {unit.topics.length === 0 && (
                            <p className="text-xs text-slate-400">
                              No topics added.
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )
        })}

        {filteredSubjects.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center xl:col-span-2">
            <BookOpen className="mx-auto mb-3 text-slate-300" size={32} />
            <h3 className="font-semibold text-slate-700">
              No subjects found
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Try another search or create a new subject.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
