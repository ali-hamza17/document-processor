import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Loader2, XCircle, Clock, AlertTriangle, Trash2 } from 'lucide-react'
import { getDocument, deleteDocument } from '@/lib/api'
import ExtractionResult from '@/components/ExtractionResult'

const statusBadge: Record<string, JSX.Element> = {
  pending: <span className="badge-pending"><Clock className="w-3 h-3" />Pending</span>,
  processing: <span className="badge-processing"><Loader2 className="w-3 h-3 animate-spin" />Processing</span>,
  done: <span className="badge-done">Done</span>,
  failed: <span className="badge-failed"><XCircle className="w-3 h-3" />Failed</span>,
}

export default function DocumentDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: doc, isLoading } = useQuery({
    queryKey: ['document', id],
    queryFn: () => getDocument(id!),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === 'pending' || status === 'processing' ? 2000 : false
    },
  })

  const handleDelete = async () => {
    if (!confirm('Delete this document?')) return
    await deleteDocument(id!)
    navigate('/')
  }

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
      </div>
    )
  }

  if (!doc) return null

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-white truncate">{doc.original_filename}</h1>
          <div className="flex items-center gap-3 mt-1">
            {statusBadge[doc.status]}
            {doc.doc_type && doc.doc_type !== 'unknown' && (
              <span className="text-xs text-gray-500 capitalize">{doc.doc_type}</span>
            )}
            {doc.page_count && (
              <span className="text-xs text-gray-500">{doc.page_count} pages</span>
            )}
          </div>
        </div>
        <button onClick={handleDelete} className="btn-danger">
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>

      {doc.status === 'pending' || doc.status === 'processing' ? (
        <div className="card p-12 text-center">
          <Loader2 className="w-10 h-10 animate-spin text-brand-400 mx-auto mb-4" />
          <p className="text-gray-300 font-medium">Processing your document...</p>
          <p className="text-sm text-gray-500 mt-1">
            This may take a moment. The page will update automatically.
          </p>
        </div>
      ) : doc.status === 'failed' ? (
        <div className="card p-8 text-center border-red-900/40">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
          <p className="text-gray-300 font-medium">Processing failed</p>
          {doc.error_message && (
            <p className="text-sm text-gray-500 mt-2 font-mono">{doc.error_message}</p>
          )}
        </div>
      ) : doc.extraction_result ? (
        <ExtractionResult
          docType={doc.doc_type ?? 'general'}
          result={doc.extraction_result}
        />
      ) : null}
    </div>
  )
}
