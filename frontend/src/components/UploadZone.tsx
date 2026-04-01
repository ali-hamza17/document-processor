import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Loader2, CheckCircle } from 'lucide-react'
import { uploadDocument } from '@/lib/api'
import clsx from 'clsx'

interface Props {
  onSuccess: () => void
}

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
  'text/markdown': ['.md'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
}

export default function UploadZone({ onSuccess }: Props) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(
    async (accepted: File[]) => {
      if (!accepted.length) return
      setUploading(true)
      setError(null)
      setDone(false)
      setProgress(0)
      try {
        await uploadDocument(accepted[0], setProgress)
        setDone(true)
        setTimeout(() => {
          setDone(false)
          setUploading(false)
          onSuccess()
        }, 1200)
      } catch (e: unknown) {
        const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Upload failed'
        setError(msg)
        setUploading(false)
      }
    },
    [onSuccess],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    disabled: uploading,
  })

  return (
    <div
      {...getRootProps()}
      className={clsx(
        'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors',
        isDragActive
          ? 'border-brand-500 bg-brand-500/10'
          : 'border-gray-700 hover:border-gray-500 hover:bg-gray-900/50',
        uploading && 'pointer-events-none',
      )}
    >
      <input {...getInputProps()} />

      {done ? (
        <div className="flex flex-col items-center gap-3 text-green-400">
          <CheckCircle className="w-10 h-10" />
          <p className="font-medium">Uploaded! Processing...</p>
        </div>
      ) : uploading ? (
        <div className="flex flex-col items-center gap-3 text-brand-400">
          <Loader2 className="w-10 h-10 animate-spin" />
          <p className="font-medium">{progress < 100 ? `Uploading ${progress}%` : 'Processing...'}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <Upload className="w-10 h-10" />
          <div>
            <p className="font-medium text-gray-200">
              {isDragActive ? 'Drop it here' : 'Drop a file or click to upload'}
            </p>
            <p className="text-sm mt-1">PDF, DOCX, TXT, MD, PNG, JPG — up to 50MB</p>
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </div>
  )
}
