import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { register } from '@/lib/api'
import { auth } from '@/lib/auth'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    organization_name: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const data = await register(form)
      auth.setTokens(data.access_token, data.refresh_token)
      navigate('/')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setError(msg ?? 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-semibold text-white">DocuProcess</span>
        </div>

        <div className="card p-6">
          <h1 className="text-lg font-semibold text-white mb-1">Create an account</h1>
          <p className="text-sm text-gray-400 mb-6">Start processing documents in minutes</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Full name</label>
              <input type="text" value={form.full_name} onChange={set('full_name')} className="input" placeholder="Jane Smith" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Work email</label>
              <input type="email" value={form.email} onChange={set('email')} className="input" placeholder="jane@company.com" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Organization</label>
              <input type="text" value={form.organization_name} onChange={set('organization_name')} className="input" placeholder="Acme Corp" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Password</label>
              <input type="password" value={form.password} onChange={set('password')} className="input" placeholder="••••••••" required minLength={8} />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
