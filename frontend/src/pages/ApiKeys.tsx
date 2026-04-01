import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Key, Plus, Copy, Trash2, CheckCircle } from 'lucide-react'
import { listApiKeys, createApiKey, revokeApiKey } from '@/lib/api'

export default function ApiKeys() {
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [newKey, setNewKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const { data: keys = [], isLoading } = useQuery({
    queryKey: ['api-keys'],
    queryFn: listApiKeys,
  })

  const handleCreate = async () => {
    if (!name.trim()) return
    setCreating(true)
    try {
      const result = await createApiKey(name)
      setNewKey(result.full_key)
      setName('')
      qc.invalidateQueries({ queryKey: ['api-keys'] })
    } finally {
      setCreating(false)
    }
  }

  const handleRevoke = async (id: string) => {
    if (!confirm('Revoke this API key?')) return
    await revokeApiKey(id)
    qc.invalidateQueries({ queryKey: ['api-keys'] })
  }

  const handleCopy = () => {
    if (!newKey) return
    navigator.clipboard.writeText(newKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">API Keys</h1>
        <p className="text-sm text-gray-400 mt-1">
          Use API keys to authenticate programmatic requests. Keys are shown once at creation.
        </p>
      </div>

      {/* Create key */}
      <div className="card p-4 mb-6">
        <h2 className="text-sm font-medium text-gray-300 mb-3">Create new API key</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Production, CI/CD"
            className="input flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <button onClick={handleCreate} disabled={creating || !name.trim()} className="btn-primary">
            <Plus className="w-4 h-4" />
            Create
          </button>
        </div>

        {newKey && (
          <div className="mt-4 p-3 bg-green-900/20 border border-green-900/40 rounded-lg">
            <p className="text-xs text-green-400 font-medium mb-2">
              Copy your key now — it won't be shown again.
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs font-mono text-green-300 bg-gray-900 px-3 py-2 rounded break-all">
                {newKey}
              </code>
              <button onClick={handleCopy} className="btn-secondary flex-shrink-0">
                {copied ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Key list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-4 bg-gray-800 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : keys.length === 0 ? (
        <div className="card p-10 text-center">
          <Key className="w-8 h-8 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-400">No API keys yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {keys.map((key: { id: string; name: string; prefix: string; created_at: string; last_used_at: string | null }) => (
            <div key={key.id} className="card p-4 flex items-center gap-4">
              <Key className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-200">{key.name}</p>
                <p className="text-xs text-gray-500 font-mono mt-0.5">
                  {key.prefix}••••••••
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-gray-500">
                  Created {new Date(key.created_at).toLocaleDateString()}
                </p>
                {key.last_used_at && (
                  <p className="text-xs text-gray-600">
                    Last used {new Date(key.last_used_at).toLocaleDateString()}
                  </p>
                )}
              </div>
              <button
                onClick={() => handleRevoke(key.id)}
                className="btn-danger p-2"
                title="Revoke"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Usage example */}
      <div className="mt-8 card p-5">
        <h3 className="text-sm font-medium text-gray-300 mb-3">Usage example</h3>
        <pre className="text-xs font-mono text-gray-400 bg-gray-950 rounded-lg p-4 overflow-x-auto">
{`curl -X POST https://your-domain.com/api/v1/documents/upload \\
  -H "X-API-Key: dp_your_key_here" \\
  -F "file=@invoice.pdf"`}
        </pre>
      </div>
    </div>
  )
}
