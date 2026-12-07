
import {
  BookOpen,
  CheckCircle2,
  Clock3,
  Target,
  TrendingUp,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

const weeklyData = [
  { day: 'Mon', hours: 2 },
  { day: 'Tue', hours: 3 },
  { day: 'Wed', hours: 1.5 },
  { day: 'Thu', hours: 4 },
  { day: 'Fri', hours: 2.5 },
  { day: 'Sat', hours: 5 },
  { day: 'Sun', hours: 3 },
]

const subjects = [
  { name: 'Web Design and Development', progress: 75 },
  { name: 'Advanced Data Structures and Algorithms using Python', progress: 60 },
  { name: 'Advanced Database Technologies', progress: 85 },
  { name: 'Python Programming', progress: 45 },
  { name: 'Applied Modern Technologies', progress: 90 },
  { name: 'Digital IT Technologies', progress: 55 },
]

const stats = [
  {
    title: 'Total Subjects',
    value: '4',
    icon: BookOpen,
    color: 'bg-blue-100 text-blue-700',
  },
  {
    title: 'Completed Topics',
    value: '32',
    icon: CheckCircle2,
    color: 'bg-green-100 text-green-700',
  },
  {
    title: 'Study Hours',
    value: '21',
    icon: Clock3,
    color: 'bg-purple-100 text-purple-700',
  },
  {
    title: 'Overall Progress',
    value: '66%',
    icon: Target,
    color: 'bg-orange-100 text-orange-700',
  },
]

export default function Analytics() {
  return (
    <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-9">

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track your learning progress and study performance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {stat.title}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-bold text-slate-900">
              Weekly Study Activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sample study hours throughout the week
            </p>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar
                  dataKey="hours"
                  name="Study Hours"
                  fill="#4F46E5"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-900">
            Subject Progress
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Sample completion percentage by subject
          </p>

          <div className="mt-7 space-y-6">
            {subjects.map((subject) => (
              <div key={subject.name}>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-700">
                    {subject.name}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {subject.progress}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${subject.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <TrendingUp size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">
              Keep Learning!
            </h2>
            <p className="text-sm text-slate-500">
              Consistent daily study helps you achieve your semester goals.
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}
