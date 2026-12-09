
import { useState } from 'react'
import {
  GraduationCap, User, Mail, Lock, Eye, EyeOff
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

interface SignupProps {
  onLogin: () => void
}

function Signup({ onLogin }: SignupProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  
const handleSignup = async (e: React.FormEvent) => {
  e.preventDefault()

  if (password.length < 8) {
    alert('Password must contain at least 8 characters.')
    return
  }

  if (password !== confirmPassword) {
    alert('Passwords do not match.')
    return
  }

  try {
    const response = await fetch(`${API_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        full_name: name,
        email: email,
        password: password,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.detail || 'Registration failed.')
      return
    }

    alert('Account created successfully!')
    onLogin()

  } catch (error) {
    alert('Unable to connect to the server. Please try again.')
    console.error(error)
  }
}


  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb] p-5">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">

        <div className="mb-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap size={30} />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Join StudyMate Pro and start learning smarter.
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Full Name
            </label>

            <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-blue-500">
              <User size={18} className="text-slate-400" />

              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full p-3 text-sm outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email Address
            </label>

            <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-blue-500">
              <Mail size={18} className="text-slate-400" />

              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full p-3 text-sm outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-blue-500">
              <Lock size={18} className="text-slate-400" />

              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full p-3 text-sm outline-none"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
                className="text-slate-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Confirm Password
            </label>

            <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-blue-500">
              <Lock size={18} className="text-slate-400" />

              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full p-3 text-sm outline-none"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#173b70] py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Create Account
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <button
            onClick={onLogin}
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            Login
          </button>
        </p>

      </div>
    </div>
  )
}

export default Signup
