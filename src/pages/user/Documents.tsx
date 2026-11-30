import { useRef, useState, useCallback, useEffect } from 'react'
import { UploadCloud, FileText, Trash2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getBookings } from '@/api/booking.api'
import type { Booking, BookingDocument } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import { PageHeader } from '@/components/admin/PageHeader'
import { getDocumentsByBooking, uploadBookingDocument, deleteDocument } from '@/api/document.api'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fileSizeLabel(bytes?: number): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileTypeLabel(fileType: string): string {
  const ext = fileType.split('/').pop()?.toUpperCase() ?? fileType.toUpperCase()
  return ext
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Documents() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedBookingId, setSelectedBookingId] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const { data: bookingsResp, loading: bookingsLoading } = useApi<{
    data: Booking[]
  }>(() => getBookings({ limit: 100 }), { immediate: true })

  const bookings: Booking[] = bookingsResp?.data ?? []

  // The bookings list does not include documents, so load them per booking
  // (most recent 30 bookings) and flatten.
  const [allDocuments, setAllDocuments] = useState<Array<BookingDocument & { bookingNumber: string }>>([])
  const [docsLoading, setDocsLoading] = useState(false)
  const bookingKey = bookings.map((b) => b.id).join(',')

  const loadDocuments = useCallback(async (list: Booking[]) => {
    setDocsLoading(true)
    try {
      const recent = list.slice(0, 30)
      const groups = await Promise.all(
        recent.map(async (b) => {
          try {
            const docs = await getDocumentsByBooking(b.id)
            return docs.map((doc) => ({ ...doc, bookingNumber: b.bookingNumber }))
          } catch {
            return []
          }
        })
      )
      setAllDocuments(groups.flat())
    } finally {
      setDocsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (bookings.length) loadDocuments(bookings)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingKey, loadDocuments])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setSelectedFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) setSelectedFile(file)
  }

  const { execute: refetchBookings } = useApi<{ data: Booking[] }>(
    () => getBookings({ limit: 100 }),
    { immediate: false }
  )

  const handleUpload = useCallback(async () => {
    if (!selectedFile || !selectedBookingId) return
    setUploading(true)
    setUploadError(null)
    try {
      await uploadBookingDocument(Number(selectedBookingId), selectedFile)
      setSelectedFile(null)
      setSelectedBookingId('')
      if (fileInputRef.current) fileInputRef.current.value = ''
      await loadDocuments(bookings)
    } catch (err: any) {
      setUploadError(err?.response?.data?.message ?? 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }, [selectedFile, selectedBookingId, bookings, loadDocuments])

  const handleDelete = useCallback(
    async (doc: BookingDocument & { bookingNumber: string }) => {
      setDeletingId(doc.id)
      try {
        await deleteDocument(doc.id)
        await loadDocuments(bookings)
      } finally {
        setDeletingId(null)
      }
    },
    [bookings, loadDocuments]
  )

  return (
    <div className="space-y-8">
      {/* Page header */}
      <PageHeader title="Documents" description="Share files with your host for a booking, such as ID or a booking confirmation" />

      {/* Upload section */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold text-slate-900">Upload a document</h2>
        </CardHeader>
        <CardBody className="space-y-5">
          {/* Drop zone */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Choose a file to upload, or drop one here"
            className={cn(
              'border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors duration-200 select-none',
              isDragging
                ? 'border-teal-600 bg-teal-50'
                : 'border-teal-300 bg-teal-50/50 hover:border-teal-500 hover:bg-teal-50'
            )}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <UploadCloud
              className={cn(
                'w-10 h-10 transition-colors',
                isDragging ? 'text-teal-700' : 'text-teal-600'
              )}
            />
            <div className="text-center">
              <p className="text-sm font-medium text-slate-700">
                Choose a file or drag it here
              </p>
              <p className="text-xs text-slate-600 mt-1">
                PDF, DOC, DOCX, JPG, PNG (max 10 MB)
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            tabIndex={-1}
            aria-label="Document file"
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          />

          {/* File + booking selection + upload button */}
          {selectedFile && (
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700 mb-1 font-bold">Selected file</p>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <FileText className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span className="text-sm text-slate-700 truncate">{selectedFile.name}</span>
                  <span className="text-xs text-slate-600 ml-auto flex-shrink-0">
                    {fileSizeLabel(selectedFile.size)}
                  </span>
                </div>
              </div>

              <div className="w-full sm:w-64">
                <label htmlFor="doc-booking" className="block text-sm text-slate-700 mb-1 font-bold">Booking</label>
                <select
                  id="doc-booking"
                  className="w-full rounded-lg border border-slate-300 px-3 min-h-11 text-sm bg-white text-slate-900 outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  disabled={bookingsLoading}
                >
                  <option value="">Select a booking…</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bookingNumber} — {b.service?.title ?? 'Listing unavailable'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  className="min-h-11"
                  onClick={handleUpload}
                  isLoading={uploading}
                  disabled={!selectedBookingId || uploading}
                  leftIcon={<UploadCloud className="w-3.5 h-3.5" />}
                >
                  Upload
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="text-sm text-slate-700 hover:text-slate-900 font-medium min-h-11 px-2 underline underline-offset-4"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {uploadError && (
            <p role="alert" className="text-sm font-medium text-red-700">{uploadError}</p>
          )}
        </CardBody>
      </Card>

      {/* Documents table */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold text-slate-900">Uploaded documents</h2>
          {allDocuments.length > 0 && (
            <Badge variant="secondary">{allDocuments.length}</Badge>
          )}
        </CardHeader>
        <CardBody className="p-0">
          {bookingsLoading ? (
            <div className="p-5 space-y-3 animate-pulse motion-reduce:animate-none" aria-busy="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-4 bg-slate-200 rounded flex-1" />
                  <div className="h-4 bg-slate-100 rounded w-24" />
                  <div className="h-4 bg-slate-100 rounded w-16" />
                </div>
              ))}
            </div>
          ) : allDocuments.length === 0 ? (
            <div className="p-14 text-center">
              <FileText className="w-10 h-10 text-teal-600 mx-auto mb-3" aria-hidden="true" />
              <p className="font-display text-lg font-bold text-slate-900">No documents yet</p>
              <p className="text-slate-600 text-sm mt-1">Documents you upload for a booking will show up here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Documents uploaded for your bookings</caption>
                <thead>
                  <tr className="border-b border-slate-100 bg-teal-50">
                    <th scope="col" className="text-left px-5 py-3 text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Name
                    </th>
                    <th scope="col" className="text-left px-5 py-3 text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Booking
                    </th>
                    <th scope="col" className="text-left px-5 py-3 text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Type
                    </th>
                    <th scope="col" className="text-left px-5 py-3 text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Uploaded
                    </th>
                    <th scope="col" className="text-right px-5 py-3 text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-500 flex-shrink-0" aria-hidden="true" />
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-slate-800 hover:text-teal-700 truncate max-w-[200px] underline underline-offset-4 decoration-slate-300 transition-colors"
                          >
                            {doc.name}
                          </a>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs text-slate-700">{doc.bookingNumber}</span>
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant="secondary">{fileTypeLabel(doc.fileType)}</Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-700">
                        {formatDate(doc.uploadedAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleDelete(doc)}
                          disabled={deletingId === doc.id}
                          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50"
                          aria-label="Delete document"
                        >
                          {deletingId === doc.id ? (
                            <span className="inline-block w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
