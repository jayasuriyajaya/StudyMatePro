
import { useState } from 'react'
import { GraduationCap, Mail, Lock, Eye, EyeOff } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

interface LoginProps {
  onLogin: () => void
  onSignup: () => void
}

function Login({ onLogin, onSignup }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      alert('Please enter your email and password.')
      return
    }

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || 'Login failed.')
        return
      }

      sessionStorage.setItem('access_token', data.access_token)
      sessionStorage.setItem('user', JSON.stringify(data.user))

      alert('Login successful!')
      onLogin()

    } catch (error) {
      alert('Unable to connect to the server.')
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
            StudyMate Pro
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Welcome back! Sign in to continue learning.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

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
                placeholder="Enter your password"
                className="w-full p-3 text-sm outline-none"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#173b70] py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Login
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Don't have an account?{' '}
          <button
            onClick={onSignup}
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            Sign Up
          </button>
        </p>

      </div>
    </div>
  )
}

export default Login
