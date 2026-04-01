import { Link } from 'react-router-dom'
import { FileText, Clock, CheckCircle, XCircle, Loader2, FileSearch } from 'lucide-react'
import clsx from 'clsx'

interface Document {
  id: string
  original_filename: string
  status: 'pending' | 'processing' | 'done' | 'failed'
  doc_type: string | null
  file_size_bytes: number
  page_count: number | null
  created_at: string
}

const statusConfig = {
  pending: { label: 'Pending', icon: Clock, cls: 'badge-pending' },
  processing: { label: 'Processing', icon: Loader2, cls: 'badge-processing' },
  done: { label: 'Done', icon: CheckCircle, cls: 'badge-done' },
  failed: { label: 'Failed', icon: XCircle, cls: 'badge-failed' },
}

const docTypeLabels: Record<string, string> = {
  invoice: 'Invoice',
  contract: 'Contract',
  general: 'General',
  unknown: 'Unknown',
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function DocumentCard({ doc }: { doc: Document }) {
  const { label, icon: Icon, cls } = statusConfig[doc.status]

  return (
    <Link
      to={`/documents/${doc.id}`}
      className="card p-4 flex items-center gap-4 hover:border-gray-700 transition-colors group"
    >
      <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-600/20 transition-colors">
        <FileText className="w-5 h-5 text-gray-400 group-hover:text-brand-400" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-100 truncate">{doc.original_filename}</p>
        <p className="text-xs text-gray-500 mt-0.5">
          {formatBytes(doc.file_size_bytes)}
          {doc.page_count && ` · ${doc.page_count} page${doc.page_count !== 1 ? 's' : ''}`}
          {' · '}
          {new Date(doc.created_at).toLocaleDateString()}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {doc.doc_type && doc.doc_type !== 'unknown' && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
            {docTypeLabels[doc.doc_type] ?? doc.doc_type}
          </span>
        )}
        <span className={clsx(cls, 'flex items-center gap-1')}>
          <Icon className={clsx('w-3 h-3', doc.status === 'processing' && 'animate-spin')} />
          {label}
        </span>
        <FileSearch className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
      </div>
    </Link>
  )
}
