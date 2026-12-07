
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen, Upload, Search, FileText, FileImage, File,
  Download, Trash2, Eye, X, FolderOpen, HardDrive,
  Filter, Plus
} from 'lucide-react'

type Material = {
  id: string
  name: string
  subject: string
  unit: string
  type: string
  size: number
  uploadedAt: string
  file: Blob
  source?: 'upload' | 'link'
  url?: string
}

const DB_NAME = 'StudyMateProDB'
const STORE_NAME = 'materials'

const subjects = [
  'Web Design and Development',
  'Advanced Data Structures and Algorithms using Python',
  'Advanced Database Technologies',
  'Python Programming',
  'Applied Modern Technologies',
  'Digital IT Technologies'
]

const units = [
  'Unit 1',
  'Unit 2',
  'Unit 3',
  'Unit 4',
  'Unit 5',
  'General / Other',
]

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function getMaterials(): Promise<Material[]> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).getAll()

    request.onsuccess = () => {
      resolve(request.result as Material[])
      db.close()
    }
    request.onerror = () => {
      reject(request.error)
      db.close()
    }
  })
}

async function saveMaterial(material: Material): Promise<void> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(material)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }
    transaction.onerror = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

async function removeMaterial(id: string): Promise<void> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(id)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }
    transaction.onerror = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function getFileIcon(type: string) {
  if (type.includes('pdf')) return FileText
  if (type.includes('presentation') || type.includes('powerpoint')) return FileImage
  return File
}

export default function MaterialManager() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('All Subjects')
  const [typeFilter, setTypeFilter] = useState('All Types')
  const [selectedSubject, setSelectedSubject] = useState(subjects[0])
  const [selectedUnit, setSelectedUnit] = useState('Unit 1')
  const [showUpload, setShowUpload] = useState(false)
  const [, setAddMode] = useState<'upload' | 'link'>('upload')
  const [linkName, setLinkName] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [preview, setPreview] = useState<Material | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getMaterials()
      .then(setMaterials)
      .catch(() => setMessage('Could not load saved materials.'))
      .finally(() => setLoading(false))
  }, [])

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const matchesSearch =
        material.name.toLowerCase().includes(search.toLowerCase()) ||
        material.subject.toLowerCase().includes(search.toLowerCase()) ||
        material.unit.toLowerCase().includes(search.toLowerCase())

      const matchesSubject =
        subjectFilter === 'All Subjects' ||
        material.subject === subjectFilter

      const matchesType =
        typeFilter === 'All Types' ||
        material.type.toLowerCase().includes(typeFilter.toLowerCase())

      return matchesSearch && matchesSubject && matchesType
    })
  }, [materials, search, subjectFilter, typeFilter])

  const totalSize = materials.reduce((sum, item) => sum + item.size, 0)
  const pdfCount = materials.filter(item => item.type.includes('pdf')).length

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedExtensions = /\.(pdf|ppt|pptx|doc|docx|txt)$/i

    if (!allowedExtensions.test(file.name)) {
      setMessage('Unsupported file. Please select PDF, PPT, PPTX, DOC, DOCX or TXT.')
      event.target.value = ''
      return
    }

    if (file.size > 25 * 1024 * 1024) {
      setMessage('File is too large. Maximum upload size is 25 MB.')
      event.target.value = ''
      return
    }

    const material: Material = {
      id: crypto.randomUUID(),
      name: file.name,
      subject: selectedSubject,
      unit: selectedUnit,
      type: file.type || file.name.split('.').pop()?.toLowerCase() || 'file',
      size: file.size,
      uploadedAt: new Date().toISOString(),
      file,
    }

    try {
      await saveMaterial(material)
      setMaterials(previous => [material, ...previous])
      setMessage('Material uploaded and saved successfully.')
      setShowUpload(false)
    } catch {
      setMessage('Could not save this file. Please try again.')
    }

    event.target.value = ''
  }

  async function handleDelete(material: Material) {
    if (!window.confirm(`Delete "${material.name}"?`)) return

    try {
      await removeMaterial(material.id)
      setMaterials(previous => previous.filter(item => item.id !== material.id))
      if (preview?.id === material.id) setPreview(null)
      setMessage('Material deleted successfully.')
    } catch {
      setMessage('Could not delete this material.')
    }
  }

  function handleSaveLink() {
  if (!linkName.trim() || !linkUrl.trim()) {
    setMessage('Please enter both a material name and URL.')
    return
  }

  let parsedUrl: URL

  try {
    parsedUrl = new URL(linkUrl.trim())
  } catch {
    setMessage('Please enter a valid URL.')
    return
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    setMessage('Only HTTP and HTTPS links are allowed.')
    return
  }

  const extension = parsedUrl.pathname.split('.').pop()?.toLowerCase() || 'link'

  const newMaterial: Material = {
    id: crypto.randomUUID(),
    name: linkName.trim(),
    subject: selectedSubject,
    unit: selectedUnit,
    type: extension,
    size: 0,
    uploadedAt: new Date().toISOString(),
    file: new Blob(),
    source: 'link',
    url: parsedUrl.href
  }

  saveMaterial(newMaterial)
    .then(() => {
      setMaterials(previous => [newMaterial, ...previous])
      setLinkName('')
      setLinkUrl('')
      setShowUpload(false)
      setAddMode('upload')
      setMessage('Online material link saved successfully.')
    })
    .catch(() => {
      setMessage('Failed to save the material link.')
    })
}

  function handleDownload(material: Material) {
    const url = URL.createObjectURL(material.file)
    const link = document.createElement('a')
    link.href = url
    link.download = material.name
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  function handleOpenLink(material: Material) {
  if (!material.url) {
    setMessage('This material does not have a valid link.')
    return
  }

  window.open(material.url, '_blank', 'noopener,noreferrer')
}

  function closePreview() {
    setPreview(null)
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-9">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-700">Your learning library</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Study Materials
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Upload, organize and access your semester study materials.
          </p>
        </div>

        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
        >
          <Plus size={18} /> Add Material
        </button>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <span>{message}</span>
          <button onClick={() => setMessage('')} aria-label="Dismiss message">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Materials', value: materials.length, icon: BookOpen },
          { label: 'PDF Documents', value: pdfCount, icon: FileText },
          { label: 'Storage Used', value: formatSize(totalSize), icon: HardDrive },
          { label: 'Subjects Covered', value: new Set(materials.map(m => m.subject)).size, icon: FolderOpen },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{stat.label}</span>
                <span className="rounded-xl bg-blue-50 p-2 text-blue-700">
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search materials, subjects or units..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={subjectFilter}
              onChange={event => setSubjectFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option>All Subjects</option>
              {subjects.map(subject => <option key={subject}>{subject}</option>)}
            </select>

            <select
              value={typeFilter}
              onChange={event => setTypeFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option>All Types</option>
              <option value="pdf">PDF</option>
              <option value="presentation">PowerPoint</option>
              <option value="word">Word</option>
              <option value="text">Text</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">Your Documents</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredMaterials.length} material(s) found
            </p>
          </div>
          <Filter size={19} className="text-slate-400" />
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading your materials...</div>
        ) : filteredMaterials.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <FolderOpen size={26} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">No materials found</h3>
            <p className="mt-1 text-sm text-slate-500">
              Upload your first study document or change your search filters.
            </p>
            <button
              onClick={() => setShowUpload(true)}
              className="mt-4 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Upload Material
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMaterials.map(material => {
              const Icon = getFileIcon(material.type)
              return (
                <div key={material.id} className="flex flex-col gap-4 px-5 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                      <Icon size={22} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">{material.name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {material.subject} · {material.unit}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
                        <span>{material.source === 'link'
                                ? 'Online Link'
                                : formatSize(material.size)}</span>
                        <span>{new Date(material.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreview(material)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      <Eye size={15} /> Preview
                    </button>
                    <button
                      onClick={() => handleDownload(material)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                      title="Download"
                    >
                      <Download size={17} />
                    </button>
                    <button
                      onClick={() => handleDelete(material)}
                      className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white p-2 text-blue-700">
            <HardDrive size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Local document storage</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Your uploaded files are saved in this browser on this device.
              They are not uploaded to an online server. Avoid clearing this
              website's browser data unless you have backed up your documents.
            </p>
          </div>
        </div>
      </div>

      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Upload Material</h2>
                <p className="mt-1 text-sm text-slate-500">Choose a subject and unit for your file.</p>
              </div>
              <button onClick={() => setShowUpload(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={event => setSelectedSubject(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {subjects.map(subject => <option key={subject}>{subject}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Unit</label>
                <select
                  value={selectedUnit}
                  onChange={event => setSelectedUnit(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {units.map(unit => <option key={unit}>{unit}</option>)}
                </select>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60 px-5 py-9 text-center hover:border-blue-400"
              >
                <Upload size={28} className="text-blue-700" />
                <span className="mt-3 text-sm font-semibold text-slate-800">Choose a file to upload</span>
                <span className="mt-1 text-xs text-slate-500">PDF, PPT, PPTX, DOC, DOCX or TXT · Maximum 25 MB</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.ppt,.pptx,.doc,.docx,.txt"
                className="hidden"
                onChange={handleUpload}
              />
            </div>
          </div>
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/80 p-3 sm:p-6">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between rounded-t-xl bg-white px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">{preview.name}</p>
              <p className="text-xs text-slate-500">{preview.subject} · {preview.unit}</p>
            </div>
            <button onClick={closePreview} className="ml-3 rounded-lg p-2 text-slate-600 hover:bg-slate-100">
              <X size={20} />
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center overflow-hidden rounded-b-xl bg-white">
            {preview.type.includes('pdf') || preview.name.toLowerCase().endsWith('.pdf') ? (
              <iframe
                title={`Preview of ${preview.name}`}
                src={URL.createObjectURL(preview.file)}
                className="h-full min-h-[70vh] w-full"
              />
            ) : (
              <div className="p-8 text-center">
                <FileText size={42} className="mx-auto text-blue-700" />
                <h3 className="mt-4 font-semibold text-slate-900">Preview not available for this file type</h3>
                <p className="mt-2 text-sm text-slate-500">Download the document to open it on your device.</p>
                <button
                  onClick={() => handleDownload(preview)}
                  className="mt-4 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Download File
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
