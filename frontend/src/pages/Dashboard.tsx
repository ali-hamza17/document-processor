import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { FileText, RefreshCw } from 'lucide-react'
import { listDocuments } from '@/lib/api'
import UploadZone from '@/components/UploadZone'
import DocumentCard from '@/components/DocumentCard'

export default function Dashboard() {
  const [page, setPage] = useState(1)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['documents', page],
    queryFn: () => listDocuments(page),
    refetchInterval: (query) => {
      // Poll if any document is pending/processing
      const items = query.state.data?.items ?? []
      const active = items.some(
        (d: { status: string }) => d.status === 'pending' || d.status === 'processing',
      )
      return active ? 3000 : false
    },
  })

  const handleUploadSuccess = () => {
    setTimeout(() => refetch(), 500)
  }

  const totalPages = data ? Math.ceil(data.total / data.page_size) : 1

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Documents</h1>
          <p className="text-sm text-gray-400 mt-1">Upload and process business documents with AI</p>
        </div>
        <button onClick={() => refetch()} className="btn-secondary">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <UploadZone onSuccess={handleUploadSuccess} />

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-gray-400">
            {data ? `${data.total} document${data.total !== 1 ? 's' : ''}` : 'Documents'}
          </h2>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 bg-gray-800 rounded w-1/3" />
                    <div className="h-3 bg-gray-800 rounded w-1/5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : data?.items.length === 0 ? (
          <div className="card p-12 text-center">
            <FileText className="w-10 h-10 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No documents yet</p>
            <p className="text-sm text-gray-600 mt-1">Upload your first document above</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data?.items.map((doc: Parameters<typeof DocumentCard>[0]['doc']) => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary"
            >
              Previous
            </button>
            <span className="text-sm text-gray-400">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
