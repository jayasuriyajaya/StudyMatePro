import Login from './components/Login'
import Signup from './components/Signup'
import SubjectManager from './components/SubjectManager'
import MaterialManager from './components/MaterialManager'
import AIAssistant from './components/AIAssistant'
import StudyPlanner from './components/StudyPlanner'
import AIQuizManager from './components/AIQuizManager'
import Analytics from './components/Analytics'
import SettingsPage from './components/Settings'
import { useState, useEffect } from 'react'
import {
  LayoutDashboard, BookOpen, FileText, Brain,
  CalendarDays, ClipboardCheck, BarChart3,
  Settings, Search, Bell, Menu, X,
  ChevronRight, Clock3, Flame, Target,
  GraduationCap, CheckCircle2, Circle,
  ArrowUpRight, Sparkles, Plus, LogOut
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, Tooltip,
} from 'recharts'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const subjects = [
  { name: 'Web Design and Development', code: '25CA101', progress: 75, units: '3 of 4 units', color: '#2563eb' },
  { name: 'Advanced Data Structures and Algorithms using Python', code: '25CA102', progress: 55, units: '2 of 4 units', color: '#8b5cf6' },
  { name: 'Advanced Database Technologies', code: '25CA103', progress: 85, units: '4 of 5 units', color: '#0d9488' },
  { name: 'Python Programming', code: '25CA104', progress: 35, units: '1 of 4 units', color: '#ea580c' },
  { name: 'Applied Modern Technologies', code: '25CA105', progress: 90, units: '5 of 5 units', color: '#16a34a' },
  { name: 'Digital IT Technologies', code: '25FC103', progress: 60, units: '3 of 5 units', color: '#eab308' },
]

const schedule = [
  { time: '09:00 AM', title: 'Binary Trees & Traversal', subject: 'Data Structures', done: true },
  { time: '11:00 AM', title: 'Normalization', subject: 'Database Management', done: false },
  { time: '02:00 PM', title: 'Matrix Operations', subject: 'Advanced Mathematics', done: false },
  { time: '04:00 PM', title: 'React Fundamentals', subject: 'Advanced Web Technology', done: false },
]

const chartData = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 3.5 },
  { day: 'Wed', hours: 2 },
  { day: 'Thu', hours: 4 },
  { day: 'Fri', hours: 3 },
  { day: 'Sat', hours: 5 },
  { day: 'Sun', hours: 3.5 },
]

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My Subjects', icon: BookOpen },
  { label: 'Study Materials', icon: FileText },
  { label: 'AI Study Assistant', icon: Brain },
  { label: 'Study Planner', icon: CalendarDays },
  { label: 'Mock Tests', icon: ClipboardCheck },
  { label: 'Analytics', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
]

function App() {
  const [active, setActive] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [completed, setCompleted] = useState(
    schedule.map(item => item.done)
  )
  const [search, setSearch] = useState('')
  const [authPage, setAuthPage] = useState<
    'login' | 'signup' | 'dashboard'
  >('login')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [currentUser, setCurrentUser] = useState<{
  full_name: string
  email: string
} | null>(null)

const [notificationsOpen, setNotificationsOpen] = useState(false)

const [notifications, setNotifications] = useState([
  {
    id: 1,
    title: 'Study reminder',
    message: 'Time to continue your planned study session.',
    time: 'Just now',
    unread: true,
  },
  {
    id: 2,
    title: 'Mock test reminder',
    message: 'You have a mock test to complete.',
    time: 'Today',
    unread: true,
  },
  {
    id: 3,
    title: 'Daily goal',
    message: 'Keep working towards your study target.',
    time: 'Today',
    unread: true,
  },
])

useEffect(() => {
  const savedTheme = localStorage.getItem('studymate_appearance')

  document.documentElement.classList.toggle(
    'dark',
    savedTheme === 'Dark'
  )
}, [])

useEffect(() => {
  const verifySession = async () => {
    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setCheckingAuth(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const user = await response.json()

        sessionStorage.setItem('user', JSON.stringify(user))
        setCurrentUser(user)
        setAuthPage('dashboard')
      } else {
        sessionStorage.removeItem('access_token')
        sessionStorage.removeItem('user')
      }
    } catch (error) {
      console.error('Session verification failed:', error)
      sessionStorage.removeItem('access_token')
      sessionStorage.removeItem('user')
    } finally {
      setCheckingAuth(false)
    }
  }

  verifySession()
}, [])

  const toggleTask = (index: number) => {
    setCompleted(old =>
      old.map((value, i) => i === index ? !value : value)
    )
  }

  
if (checkingAuth) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
      <p className="text-sm font-medium text-slate-600">
        Verifying your session...
      </p>
    </div>
  )
}

if (authPage === 'login') {
  return (
    <Login
      onSignup={() => setAuthPage('signup')}
      onLogin={() => {
        const savedUser = sessionStorage.getItem('user')

        if (savedUser) {
          setCurrentUser(JSON.parse(savedUser))
        }

        setAuthPage('dashboard')
      }}
    />
  )
}

if (authPage === 'signup') {
  return (
    <Signup
      onLogin={() => setAuthPage('login')}
    />
  )
}


  const Sidebar = () => (
    <aside className="flex h-full flex-col bg-[#132c52] text-white">
      <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500">
          <GraduationCap size={25} />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">StudyMate Pro</h1>
          <p className="text-[10px] tracking-widest text-blue-200">LEARN SMARTER</p>
        </div>
      </div>

      <div className="px-4 pt-7">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-blue-300">
          Workspace
        </p>
        <nav className="space-y-1">
          {navigation.map(item => {
            const Icon = item.icon
            const selected = active === item.label
            return (
              <button
                key={item.label}
                onClick={() => {
                  setActive(item.label)
                  setMobileOpen(false)
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                  selected
                    ? 'bg-blue-600 font-semibold text-white shadow-lg shadow-blue-950/20'
                    : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.label === 'AI Study Assistant' && (
                  <span className="ml-auto rounded bg-blue-400/20 px-2 py-0.5 text-[9px] text-blue-200">
                    AI
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto space-y-4 p-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <Sparkles size={20} className="mb-3 text-blue-300" />
          <p className="text-sm font-semibold">Keep going!</p>
          <p className="mt-1 text-xs leading-5 text-blue-200">
            Small progress every day leads to great results.
          </p>
        </div>
        <button
          onClick={() => setActive('Settings')}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-blue-100/75 hover:bg-white/10"
        >
          <Settings size={18} /> Settings
        </button>
        <p className="border-t border-white/10 pt-4 text-center text-[10px] text-blue-300">
          STUDYMATE PRO · VERSION 1.0
        </p>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="flex min-h-screen">
        <div className="hidden w-[255px] shrink-0 lg:block">
          <Sidebar />
        </div>

        <div className={`fixed inset-y-0 left-0 z-50 w-[270px] transition-transform lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex h-full flex-col">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 z-10 rounded-lg p-2 text-white"
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
            <Sidebar />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <Menu size={22} />
              </button>
              <div>
                <p className="hidden text-xs text-slate-400 sm:block">
                  Workspace / {active}
                </p>
                <h2 className="text-base font-bold text-slate-800 sm:text-lg">
                  {active}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={17} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search anything..."
                  className="w-48 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-blue-400 md:w-64"
                />
              </div>
              <div className="relative">
  <button
    type="button"
    aria-label="Notifications"
    onClick={() => setNotificationsOpen(!notificationsOpen)}
    className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
  >
    <Bell size={20} />

    {notifications.some(item => item.unread) && (
      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
    )}
  </button>

  {notificationsOpen && (
    <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
      <div className="flex items-center justify-between border-b border-slate-200 p-4">
        <h3 className="font-bold text-slate-800">
          Notifications
        </h3>

        <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
          {notifications.filter(item => item.unread).length} unread
        </span>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            No notifications
          </p>
        ) : (
          notifications.map(item => (
            <div
              key={item.id}
              className={`border-b border-slate-100 p-4 ${
                item.unread ? 'bg-blue-50/50' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {item.message}
                  </p>

                  <p className="mt-2 text-[10px] text-slate-400">
                    {item.time}
                  </p>
                </div>

                {item.unread && (
                  <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                )}
              </div>

              {item.unread && (
                <button
                  onClick={() =>
                    setNotifications(previous =>
                      previous.map(notification =>
                        notification.id === item.id
                          ? { ...notification, unread: false }
                          : notification
                      )
                    )
                  }
                  className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Mark as read
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between p-3">
        <button
          onClick={() =>
            setNotifications(previous =>
              previous.map(item => ({ ...item, unread: false }))
            )
          }
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          Mark all as read
        </button>

        <button
          onClick={() => setNotifications([])}
          className="text-xs font-semibold text-red-500 hover:underline"
        >
          Clear all
        </button>
      </div>
    </div>
  )}
</div>
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                  {currentUser?.full_name
                    ? currentUser.full_name
                      .split(' ')
                      .filter(Boolean)
                      .slice(0, 2)
                      .map(word => word[0])
                      .join('')
                      .toUpperCase()
                  : 'JS'}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-slate-800">
                    {currentUser?.full_name || 'My Account'}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {currentUser?.email || 'MCA Student'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem('access_token')
                  sessionStorage.removeItem('user')

                  setCurrentUser(null)
                  setCheckingAuth(false)
                  setAuthPage('login')
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </header>

        {active === 'My Subjects' ? (
          <SubjectManager />
        ) : active === 'Study Materials' ? (
          <MaterialManager />
        ) : active === 'Study Planner' ? (
          <StudyPlanner />
        ) : active === 'AI Study Assistant' ? (
          <AIAssistant />
        ) : active === 'Mock Tests' ? (
          <AIQuizManager />
        ) : active === 'Analytics' ? (
          <Analytics />
        ) : active === 'Settings' ? (
          <SettingsPage />
        ) : (
          <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-9">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-blue-600">YOUR LEARNING SPACE</p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Welcome back, {currentUser?.full_name || 'Student'}! 👋
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Stay focused. Your semester goals are within reach.
                </p>
              </div>
              <button className="flex items-center justify-center gap-2 self-start rounded-lg bg-[#173b70] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-900/10 transition hover:bg-blue-800 sm:self-auto">
                <Plus size={17} /> Plan Your Study
              </button>
            </section>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Total Subjects', value: '04', note: 'This semester', icon: BookOpen, color: 'blue' },
                { label: 'Topics Completed', value: '12', note: 'Out of 25 topics', icon: CheckCircle2, color: 'green' },
                { label: 'Study Hours', value: '23.5h', note: 'This week', icon: Clock3, color: 'purple' },
                { label: 'Daily Streak', value: '05 Days', note: 'Keep it going!', icon: Flame, color: 'orange' },
              ].map((stat) => {
                const Icon = stat.icon
                const styles: Record<string, string> = {
                  blue: 'bg-blue-50 text-blue-600',
                  green: 'bg-emerald-50 text-emerald-600',
                  purple: 'bg-purple-50 text-purple-600',
                  orange: 'bg-orange-50 text-orange-600',
                }
                return (
                  <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                      <div className={`rounded-lg p-2 ${styles[stat.color]}`}>
                        <Icon size={19} />
                      </div>
                    </div>
                    <h3 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{stat.value}</h3>
                    <p className="mt-1 text-xs text-slate-400">{stat.note}</p>
                  </div>
                )
              })}
            </section>

            <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <div className="space-y-5 xl:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900">My Subjects</h2>
                    <p className="mt-1 text-xs text-slate-500">Track your semester learning progress</p>
                  </div>
                  <button
                    onClick={() => setActive('My Subjects')}
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    View all <ChevronRight size={15} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {subjects.filter(s => `${s.name} ${s.code}`.toLowerCase().includes(search.toLowerCase())).map(subject => (
                    <button
                      key={subject.code}
                      onClick={() => setActive('My Subjects')}
                      className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                          {subject.code}
                        </span>
                        <ArrowUpRight size={17} className="text-slate-400" />
                      </div>
                      <h3 className="mt-4 min-h-10 text-sm font-bold leading-5 text-slate-800">
                        {subject.name}
                      </h3>
                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="text-slate-400">{subject.units}</span>
                        <span className="font-bold text-slate-700">{subject.progress}%</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${subject.progress}%`, backgroundColor: subject.color }}
                        />
                      </div>
                    </button>
                  ))}
                  {subjects.filter(s => `${s.name} ${s.code}`.toLowerCase().includes(search.toLowerCase())).length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500 md:col-span-2">
                      No matching subjects found.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-slate-900">Weekly Study Activity</h2>
                      <p className="mt-1 text-xs text-slate-500">Your study hours over the week</p>
                    </div>
                    <BarChart3 size={20} className="text-blue-600" />
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="studyGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                        <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                        <Area type="monotone" dataKey="hours" stroke="#2563eb" strokeWidth={2.5} fill="url(#studyGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="rounded-xl bg-[#173b70] p-5 text-white shadow-lg shadow-blue-900/10">
                  <div className="flex items-center gap-2 text-blue-200">
                    <Target size={19} />
                    <span className="text-xs font-semibold uppercase tracking-wider">Semester Goal</span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold">Your progress matters.</h2>
                  <p className="mt-2 text-xs leading-5 text-blue-100">
                    Keep completing your topics to get closer to your exam goals.
                  </p>
                  <div className="mt-5 flex items-center justify-between text-xs">
                    <span className="text-blue-200">Overall completion</span>
                    <strong>60%</strong>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-white/20">
                    <div className="h-full w-[60%] rounded-full bg-white" />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-slate-900">Today's Schedule</h2>
                      <p className="mt-1 text-xs text-slate-500">Your planned study sessions</p>
                    </div>
                    <CalendarDays size={20} className="text-blue-600" />
                  </div>
                  <div className="mt-5 space-y-5">
                    {schedule.map((item, index) => (
                      <div key={item.title} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <button
                            onClick={() => toggleTask(index)}
                            aria-label={completed[index] ? 'Mark incomplete' : 'Mark complete'}
                            className={completed[index] ? 'text-emerald-500' : 'text-slate-300 hover:text-blue-600'}
                          >
                            {completed[index] ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                          </button>
                          {index !== schedule.length - 1 && (
                            <div className="mt-2 h-full min-h-8 w-px bg-slate-200" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 pb-1">
                          <p className="text-[10px] font-semibold text-blue-600">{item.time}</p>
                          <p className={`mt-1 text-xs font-semibold ${completed[index] ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                            {item.title}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">{item.subject}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                    {completed.filter(Boolean).length} of {schedule.length} tasks completed
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                  <div className="flex items-center gap-2 text-blue-700">
                    <Sparkles size={18} />
                    <h2 className="text-sm font-bold">AI Study Assistant</h2>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-600">
                    Need help understanding a difficult topic? Your local AI tutor will be available here.
                  </p>
                  <button
                    onClick={() => setActive('AI Study Assistant')}
                    className="mt-4 flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900"
                  >
                    Explore AI Assistant <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </section>

            <footer className="border-t border-slate-200 py-5 text-center text-[11px] text-slate-400">
              © 2026 StudyMate Pro. Built for focused learning.
            </footer>
          </div>
        )}
        </main>
      </div>
    </div>
  )
}

export default App

