
import { useState, useRef, useEffect } from 'react'
import {
  Brain, Send, Trash2, User, Sparkles,
  Loader2, Bot, MessageSquare,
} from 'lucide-react'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const suggestions = [
  'Explain artificial intelligence with examples.',
  'Explain data structures & Algorithms in simple words.',
  'Help me understand Python programming.',
  'Give me important MCA exam preparation tips.',
]

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text?: string) => {
    const question = (text ?? input).trim()

    if (!question || loading) return

    const updatedMessages: Message[] = [
      ...messages,
      { role: 'user', content: question },
    ]

    setMessages(updatedMessages)
    setInput('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages.slice(-12),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to get an AI response.')
      }

      setMessages([
        ...updatedMessages,
        { role: 'assistant', content: data.reply },
      ])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    if (loading) return
    setMessages([])
    setError('')
    setInput('')
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-100px)] max-w-[1200px] flex-col p-4 sm:p-7">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
              <Brain size={25} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                AI Study Assistant
              </h1>
              <p className="text-sm text-slate-500">
                Your personal AI-powered learning companion
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={clearChat}
          disabled={loading || messages.length === 0}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={16} />
          <span className="hidden sm:inline">Clear chat</span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <div className="rounded-full bg-indigo-100 p-2 text-indigo-700">
            <Bot size={20} />
          </div>
          <div>
            <p className="font-semibold text-slate-800">StudyMate AI</p>
            <p className="text-xs text-green-600">
              Local AI · Qwen 2.5
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-2xl bg-indigo-50 p-5 text-indigo-700">
                <Sparkles size={34} />
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                What would you like to learn today?
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Ask questions, understand difficult topics, or prepare for
                your MCA examinations.
              </p>

              <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                    className="rounded-xl border border-slate-200 p-4 text-left text-sm text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50"
                  >
                    <MessageSquare
                      size={17}
                      className="mb-2 text-indigo-600"
                    />
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="h-9 w-9 shrink-0 rounded-full bg-indigo-100 p-2 text-indigo-700">
                    <Bot size={20} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                    message.role === 'user'
                      ? 'bg-indigo-700 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {message.content}
                </div>

                {message.role === 'user' && (
                  <div className="h-9 w-9 shrink-0 rounded-full bg-slate-200 p-2 text-slate-600">
                    <User size={20} />
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <div className="rounded-full bg-indigo-100 p-2 text-indigo-700">
                <Bot size={19} />
              </div>
              <Loader2 size={17} className="animate-spin" />
              StudyMate AI is thinking...
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
              <p className="mt-1 text-xs">
                Your question remains in the chat. You can try sending it again.
              </p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-100 p-4 sm:p-5">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              sendMessage()
            }}
            className="flex items-end gap-3"
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  sendMessage()
                }
              }}
              placeholder="Ask StudyMate AI anything..."
              rows={1}
              className="max-h-32 min-h-12 flex-1 resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={19} />
            </button>
          </form>

          <p className="mt-2 text-center text-xs text-slate-400">
            Powered by your local Ollama AI model
          </p>
        </div>
      </div>
    </div>
  )
}
