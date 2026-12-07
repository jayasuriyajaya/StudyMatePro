
import { useState } from 'react'
import {
  User,
  Palette,
  BookOpen,
  Info,
  Save,
  Sun,
  Moon,
} from 'lucide-react'

export default function Settings() {
  const [name, setName] = useState(
    () => localStorage.getItem('studymate_name') || ''
  )
  const [email, setEmail] = useState(
    () => localStorage.getItem('studymate_email') || ''
  )
  const [course, setCourse] = useState(
    () => localStorage.getItem('studymate_course') || 'MCA'
  )
  const [dailyGoal, setDailyGoal] = useState(
    () => localStorage.getItem('studymate_daily_goal') || '3'
  )
  const [studySession, setStudySession] = useState(
    () => localStorage.getItem('studymate_session') || 'Morning'
  )
  const [appearance, setAppearance] = useState(
  () => localStorage.getItem('studymate_appearance') || 'Light'
 )

 const handleAppearanceChange = (theme: string) => {
   setAppearance(theme)
   localStorage.setItem('studymate_appearance', theme)
   document.documentElement.classList.toggle('dark', theme === 'Dark')
 }
  const [saved, setSaved] = useState(false)

  const saveSettings = () => {
    localStorage.setItem('studymate_name', name)
    localStorage.setItem('studymate_email', email)
    localStorage.setItem('studymate_course', course)
    localStorage.setItem('studymate_daily_goal', dailyGoal)
    localStorage.setItem('studymate_session', studySession)
    localStorage.setItem('studymate_appearance', appearance)

    setSaved(true)
  }

  return (
    <div className="mx-auto max-w-[1100px] space-y-7 p-4 sm:p-7 lg:p-9">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile and study preferences.
        </p>
      </div>

      {/* Profile Settings */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <User size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Profile Settings</h2>
            <p className="text-sm text-slate-500">
              Update your personal information.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Course
            </label>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="MCA">Master of Computer Applications (MCA)</option>
              <option value="MBA">Master of Business Administration (MBA)</option>
              <option value="MSc">Master of Science (MSc)</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
            <Palette size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Appearance</h2>
            <p className="text-sm text-slate-500">
              Choose your preferred appearance.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleAppearanceChange('Light')}
            className={`flex items-center gap-3 rounded-xl border p-4 ${
              appearance === 'Light'
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-slate-200'
            }`}
          >
            <Sun size={22} />
            <span className="font-medium">Light Mode</span>
          </button>

          <button
            type="button"
            onClick={() => handleAppearanceChange('Dark')}
            className={`flex items-center gap-3 rounded-xl border p-4 ${
              appearance === 'Dark'
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-slate-200'
            }`}
          >
            <Moon size={22} />
            <span className="font-medium">Dark Mode</span>
          </button>
        </div>
      </section>

      {/* Study Preferences */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <BookOpen size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Study Preferences</h2>
            <p className="text-sm text-slate-500">
              Set your personal study goals.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Daily Study Goal
            </label>
            <select
              value={dailyGoal}
              onChange={(e) => setDailyGoal(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="1">1 hour</option>
              <option value="2">2 hours</option>
              <option value="3">3 hours</option>
              <option value="4">4 hours</option>
              <option value="5">5 hours</option>
              <option value="6">6 hours</option>
              <option value="8">8 hours</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Preferred Study Session
            </label>
            <select
              value={studySession}
              onChange={(e) => setStudySession(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
              <option value="Night">Night</option>
            </select>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-orange-100 p-3 text-orange-700">
            <Info size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">About StudyMate Pro</h2>
            <p className="text-sm text-slate-500">
              Your personal AI-powered study companion.
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Version 1.0.0 · Built for MCA semester preparation.
            </p>
          </div>
        </div>
      </section>

      {/* Save */}
      <div className="flex items-center justify-between gap-4">
        {saved && (
          <p className="text-sm font-medium text-green-600">
            Settings saved successfully!
          </p>
        )}

        <button
          onClick={saveSettings}
          className="ml-auto flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3 font-medium text-white transition hover:bg-indigo-800"
        >
          <Save size={18} />
          Save Settings
        </button>
      </div>
    </div>
  )
}
