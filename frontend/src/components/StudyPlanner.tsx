
import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays, Plus, Search, Clock, CheckCircle2,
  Circle, Trash2, Pencil, X, ChevronLeft, ChevronRight,
  Target, ListTodo
} from 'lucide-react'

type Task = {
  id: string
  title: string
  subject: string
  date: string
  time: string
  duration: number
  priority: 'Low' | 'Medium' | 'High'
  completed: boolean
  description: string
}

const DB_NAME = 'StudyMateProPlanner'
const STORE_NAME = 'tasks'

const subjects = [
  'Web Design and Development',
  'Advanced Data Structures and Algorithms using Python',
  'Advanced Database Technologies',
  'Python Programming',
  'Applied Modern Technologies',
  'Digital IT Technologies'
]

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

async function loadTasks(): Promise<Task[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly')
      .objectStore(STORE_NAME).getAll()

    request.onsuccess = () => {
      resolve(request.result as Task[])
      db.close()
    }
    request.onerror = () => {
      reject(request.error)
      db.close()
    }
  })
}

async function saveTask(task: Task): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(task)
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

async function deleteTask(id: string): Promise<void> {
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

function dateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const priorityStyle = {
  High: 'bg-red-50 text-red-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-green-50 text-green-700',
}

export default function StudyPlanner() {
  const today = dateKey(new Date())

  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedDate, setSelectedDate] = useState(today)
  const [monthDate, setMonthDate] = useState(new Date())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState(subjects[0])
  const [taskDate, setTaskDate] = useState(today)
  const [time, setTime] = useState('09:00')
  const [duration, setDuration] = useState(1)
  const [priority, setPriority] = useState<Task['priority']>('Medium')
  const [description, setDescription] = useState('')

  useEffect(() => {
    loadTasks()
      .then(setTasks)
      .catch(() => setMessage('Could not load saved study tasks.'))
      .finally(() => setLoading(false))
  }, [])

  const monthYear = monthDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

  const calendarDays = useMemo(() => {
    const firstDay = new Date(
      monthDate.getFullYear(),
      monthDate.getMonth(),
      1
    )
    const startOffset = firstDay.getDay()
    const daysInMonth = new Date(
      monthDate.getFullYear(),
      monthDate.getMonth() + 1,
      0
    ).getDate()

    return [
      ...Array(startOffset).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ]
  }, [monthDate])

  const selectedTasks = tasks
    .filter(task => task.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time))

  const filteredTasks = selectedTasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.subject.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Completed' && task.completed) ||
      (statusFilter === 'Pending' && !task.completed)

    return matchesSearch && matchesStatus
  })

  const completedCount = tasks.filter(task => task.completed).length
  const pendingCount = tasks.length - completedCount
  const totalMinutes = tasks
    .filter(task => task.completed)
    .reduce((sum, task) => sum + task.duration * 60, 0)

  const selectedCompleted = selectedTasks.filter(task => task.completed).length
  const selectedProgress = selectedTasks.length
    ? Math.round((selectedCompleted / selectedTasks.length) * 100)
    : 0

  const weekStart = new Date(`${selectedDate}T00:00:00`)
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + i)
    return dateKey(date)
  })

  const weeklyTasks = tasks.filter(task => weekDates.includes(task.date))
  const weeklyCompleted = weeklyTasks.filter(task => task.completed).length

  function resetForm() {
    setTitle('')
    setSubject(subjects[0])
    setTaskDate(selectedDate)
    setTime('09:00')
    setDuration(1)
    setPriority('Medium')
    setDescription('')
    setEditingId(null)
    setShowForm(false)
  }

  function openNewTask() {
    setEditingId(null)
    setTitle('')
    setSubject(subjects[0])
    setTaskDate(selectedDate)
    setTime('09:00')
    setDuration(1)
    setPriority('Medium')
    setDescription('')
    setShowForm(true)
  }

  function openEditTask(task: Task) {
    setEditingId(task.id)
    setTitle(task.title)
    setSubject(task.subject)
    setTaskDate(task.date)
    setTime(task.time)
    setDuration(task.duration)
    setPriority(task.priority)
    setDescription(task.description)
    setShowForm(true)
  }

  async function handleSave() {
    if (!title.trim() || !taskDate || !time) {
      setMessage('Please enter a task title, date and time.')
      return
    }

    const task: Task = {
      id: editingId || crypto.randomUUID(),
      title: title.trim(),
      subject,
      date: taskDate,
      time,
      duration,
      priority,
      completed: editingId
        ? tasks.find(item => item.id === editingId)?.completed ?? false
        : false,
      description: description.trim(),
    }

    try {
      await saveTask(task)
      setTasks(previous => editingId
        ? previous.map(item => item.id === editingId ? task : item)
        : [...previous, task])
      setSelectedDate(taskDate)
      setMonthDate(new Date(`${taskDate}T00:00:00`))
      setMessage(editingId ? 'Task updated successfully.' : 'Study task added successfully.')
      resetForm()
    } catch {
      setMessage('Could not save this task. Please try again.')
    }
  }

  async function toggleTask(task: Task) {
    const updated = { ...task, completed: !task.completed }

    try {
      await saveTask(updated)
      setTasks(previous => previous.map(item =>
        item.id === task.id ? updated : item
      ))
    } catch {
      setMessage('Could not update task status.')
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return

    try {
      await deleteTask(task.id)
      setTasks(previous => previous.filter(item => item.id !== task.id))
      setMessage('Task deleted successfully.')
    } catch {
      setMessage('Could not delete this task.')
    }
  }

  function changeMonth(direction: number) {
    setMonthDate(previous => new Date(
      previous.getFullYear(),
      previous.getMonth() + direction,
      1
    ))
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-9">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-700">Plan your success</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Study Planner
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Organize your MCA study sessions and achieve your goals.
          </p>
        </div>

        <button
          onClick={openNewTask}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <Plus size={18} /> Add Study Task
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Tasks', value: tasks.length, icon: ListTodo },
          { label: 'Completed', value: completedCount, icon: CheckCircle2 },
          { label: 'Pending', value: pendingCount, icon: Circle },
          { label: 'Study Hours Completed', value: `${(totalMinutes / 60).toFixed(1)} hrs`, icon: Clock },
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

      <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Calendar</h2>
              <p className="mt-1 text-sm text-slate-500">{monthYear}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => changeMonth(-1)} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50" aria-label="Previous month">
                <ChevronLeft size={18} />
              </button>
              <button onClick={() => changeMonth(1)} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50" aria-label="Next month">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-7 gap-1 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="pb-3 text-xs font-semibold text-slate-400">{day}</div>
            ))}

            {calendarDays.map((day, index) => {
              if (day === null) return <div key={`empty-${index}`} />

              const date = dateKey(new Date(
                monthDate.getFullYear(),
                monthDate.getMonth(),
                day
              ))
              const hasTasks = tasks.some(task => task.date === date)
              const isSelected = date === selectedDate
              const isToday = date === today

              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition ${
                    isSelected
                      ? 'bg-blue-700 font-bold text-white'
                      : isToday
                        ? 'border border-blue-300 bg-blue-50 font-semibold text-blue-800'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {day}
                  {hasTasks && (
                    <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-600'}`} />
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Selected day progress</span>
              <span className="text-sm font-bold text-blue-700">{selectedProgress}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${selectedProgress}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {selectedCompleted} of {selectedTasks.length} tasks completed
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-900">Daily Schedule</h2>
              <p className="mt-1 text-sm text-slate-500">{formatDate(selectedDate)}</p>
            </div>
            <button onClick={openNewTask} className="flex items-center gap-2 self-start rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100">
              <Plus size={15} /> Add task
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search tasks..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option>All</option>
              <option>Pending</option>
              <option>Completed</option>
            </select>
          </div>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">Loading tasks...</p>
            ) : filteredTasks.length === 0 ? (
              <div className="py-10 text-center">
                <CalendarDays size={30} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">No study tasks found</p>
                <p className="mt-1 text-sm text-slate-500">Add a task to plan your study day.</p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div key={task.id} className="rounded-xl border border-slate-100 p-4 hover:border-blue-100">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleTask(task)}
                      aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
                      className={`mt-0.5 ${task.completed ? 'text-green-600' : 'text-slate-300 hover:text-blue-600'}`}
                    >
                      {task.completed ? <CheckCircle2 size={21} /> : <Circle size={21} />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className={`font-semibold ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {task.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{task.subject}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock size={13} /> {task.time}</span>
                        <span>·</span>
                        <span>{task.duration} hour(s)</span>
                        <span className={`rounded-full px-2 py-1 font-semibold ${priorityStyle[task.priority]}`}>
                          {task.priority}
                        </span>
                      </div>
                      {task.description && <p className="mt-2 text-xs leading-5 text-slate-500">{task.description}</p>}
                    </div>

                    <div className="flex gap-1">
                      <button onClick={() => openEditTask(task)} className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-700" title="Edit task">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(task)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Delete task">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-2 text-blue-700"><Target size={21} /></div>
          <div>
            <h2 className="font-bold text-slate-900">Weekly Study Progress</h2>
            <p className="mt-1 text-sm text-slate-600">Based on the selected date's week</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-6">
          <div>
            <p className="text-2xl font-bold text-slate-900">{weeklyTasks.length}</p>
            <p className="text-xs text-slate-500">Tasks planned</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-green-700">{weeklyCompleted}</p>
            <p className="text-xs text-slate-500">Tasks completed</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-700">
              {weeklyTasks.length ? Math.round(weeklyCompleted / weeklyTasks.length * 100) : 0}%
            </p>
            <p className="text-xs text-slate-500">Weekly completion</p>
          </div>
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Study Task' : 'Add Study Task'}</h2>
                <p className="mt-1 text-sm text-slate-500">Plan your next learning session.</p>
              </div>
              <button onClick={resetForm} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Task title</label>
                <input
                  value={title}
                  onChange={event => setTitle(event.target.value)}
                  placeholder="e.g. Study Binary Search Trees"
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Subject</label>
                <select value={subject} onChange={event => setSubject(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500">
                  {subjects.map(item => <option key={item}>{item}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Date</label>
                  <input type="date" value={taskDate} onChange={event => setTaskDate(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Time</label>
                  <input type="time" value={time} onChange={event => setTime(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Duration (hours)</label>
                  <input type="number" min="0.5" max="12" step="0.5" value={duration} onChange={event => setDuration(Math.min(12, Math.max(0.5, Number(event.target.value))))} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Priority</label>
                  <select value={priority} onChange={event => setPriority(event.target.value as Task['priority'])} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Description (optional)</label>
                <textarea value={description} onChange={event => setDescription(event.target.value)} rows={3} placeholder="Add notes about this study session..." className="w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500" />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={resetForm} className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button onClick={handleSave} className="flex-1 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800">
                  {editingId ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
