import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type PayrollModule = {
  id: string
  key: string
  name: string
  description: string
  sortOrder: number
}

type ModuleRecord = {
  id: string
  moduleId: string
  title: string
  description?: string | null
  jsonData: string
  createdAtUtc: string
  updatedAtUtc: string
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5058'

const moduleNames = [
  'User Creation',
  'User Type',
  'Roles',
  'User Roles',
  'Menus',
  'Role Menu Access',
  'Salary Components',
  'Pay Schedule',
  'Organzation Units Type',
  'Organzation Units',
  'Tax Components',
  'Tax slab',
  'Other Slab',
  'Report Builder',
  'Interrface Mapping',
  'Shift Master',
  'LeaveType',
  'Employee',
  'Employee Organization',
  'Bank Info',
  'Salary Structure Details',
  'Lop Summary',
  'Loan',
  'Reimbursesment',
  'Interrface Data Download',
  'ReportingRelationship',
  'EmployeeShift',
  'Attendance',
  'Leave Balance',
  'Leave Request',
  'Processed Value',
  'Report Builder Output',
]

const fallbackModules: PayrollModule[] = moduleNames.map((name, index) => ({
  id: `fallback-${index + 1}`,
  key: name.toLowerCase().replace(/[^a-z0-9]/g, ''),
  name,
  description: `Configuration and transactions for ${name}`,
  sortOrder: index + 1,
}))

function App() {
  const [modules, setModules] = useState<PayrollModule[]>([])
  const [selectedModuleId, setSelectedModuleId] = useState<string>('')
  const [records, setRecords] = useState<ModuleRecord[]>([])
  const [isLoadingModules, setIsLoadingModules] = useState(true)
  const [isLoadingRecords, setIsLoadingRecords] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [apiAvailable, setApiAvailable] = useState(true)
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [jsonData, setJsonData] = useState('{\n  "example": "value"\n}')

  const selectedModule = useMemo(
    () => modules.find((module) => module.id === selectedModuleId) ?? null,
    [modules, selectedModuleId],
  )

  useEffect(() => {
    const loadModules = async () => {
      setIsLoadingModules(true)
      setErrorMessage('')
      setStatusMessage('')

      try {
        const response = await fetch(`${apiBaseUrl}/api/modules`)
        if (!response.ok) {
          throw new Error(`Could not load modules (${response.status})`)
        }

        const data = (await response.json()) as PayrollModule[]
        setModules(data)
        setSelectedModuleId(data[0]?.id ?? '')
        setApiAvailable(true)
      } catch {
        setModules(fallbackModules)
        setSelectedModuleId(fallbackModules[0].id)
        setApiAvailable(false)
        setErrorMessage(
          `API is unreachable at ${apiBaseUrl}. Showing module list only; start backend to manage records.`,
        )
      } finally {
        setIsLoadingModules(false)
      }
    }

    void loadModules()
  }, [])

  useEffect(() => {
    if (!selectedModuleId || !apiAvailable) {
      setRecords([])
      return
    }

    const loadRecords = async () => {
      setIsLoadingRecords(true)
      setErrorMessage('')

      try {
        const response = await fetch(`${apiBaseUrl}/api/modules/${selectedModuleId}/records`)
        if (!response.ok) {
          throw new Error(`Could not load records (${response.status})`)
        }

        const data = (await response.json()) as ModuleRecord[]
        setRecords(data)
      } catch (error) {
        setRecords([])
        setErrorMessage((error as Error).message)
      } finally {
        setIsLoadingRecords(false)
      }
    }

    void loadRecords()
  }, [apiAvailable, selectedModuleId])

  const resetForm = () => {
    setEditingRecordId(null)
    setTitle('')
    setDescription('')
    setJsonData('{\n  "example": "value"\n}')
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedModuleId || !apiAvailable) {
      return
    }

    setStatusMessage('')
    setErrorMessage('')

    if (!title.trim()) {
      setErrorMessage('Title is required.')
      return
    }

    try {
      JSON.parse(jsonData)
    } catch {
      setErrorMessage('JSON data must be valid JSON.')
      return
    }

    setIsSaving(true)

    try {
      const url = editingRecordId
        ? `${apiBaseUrl}/api/modules/${selectedModuleId}/records/${editingRecordId}`
        : `${apiBaseUrl}/api/modules/${selectedModuleId}/records`

      const response = await fetch(url, {
        method: editingRecordId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          jsonData: jsonData.trim(),
        }),
      })

      if (!response.ok) {
        throw new Error(`Save failed (${response.status})`)
      }

      const savedRecord = (await response.json()) as ModuleRecord
      setStatusMessage(
        editingRecordId
          ? `Updated "${savedRecord.title}" in ${selectedModule?.name ?? 'module'}.`
          : `Created "${savedRecord.title}" in ${selectedModule?.name ?? 'module'}.`,
      )
      resetForm()

      const recordsResponse = await fetch(`${apiBaseUrl}/api/modules/${selectedModuleId}/records`)
      const recordsData = (await recordsResponse.json()) as ModuleRecord[]
      setRecords(recordsData)
    } catch (error) {
      setErrorMessage((error as Error).message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (record: ModuleRecord) => {
    setEditingRecordId(record.id)
    setTitle(record.title)
    setDescription(record.description ?? '')
    setJsonData(record.jsonData)
    setStatusMessage(`Editing "${record.title}".`)
  }

  const handleDelete = async (record: ModuleRecord) => {
    if (!selectedModuleId || !apiAvailable) {
      return
    }

    const shouldDelete = window.confirm(`Delete "${record.title}"?`)
    if (!shouldDelete) {
      return
    }

    setErrorMessage('')
    setStatusMessage('')

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/modules/${selectedModuleId}/records/${record.id}`,
        { method: 'DELETE' },
      )

      if (!response.ok) {
        throw new Error(`Delete failed (${response.status})`)
      }

      setRecords((current) => current.filter((item) => item.id !== record.id))
      setStatusMessage(`Deleted "${record.title}".`)
      if (editingRecordId === record.id) {
        resetForm()
      }
    } catch (error) {
      setErrorMessage((error as Error).message)
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>Payroll Application</h1>
        <p>React + .NET Core + SQL Server</p>
      </header>

      <section className="layout">
        <aside className="panel modules-panel">
          <h2>Modules</h2>
          {isLoadingModules ? (
            <p>Loading modules...</p>
          ) : (
            <ul className="module-list">
              {modules.map((module) => (
                <li key={module.id}>
                  <button
                    type="button"
                    className={module.id === selectedModuleId ? 'module-item active' : 'module-item'}
                    onClick={() => setSelectedModuleId(module.id)}
                  >
                    {module.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="panel content-panel">
          <div className="content-header">
            <div>
              <h2>{selectedModule?.name ?? 'Select a module'}</h2>
              <p>{selectedModule?.description ?? ''}</p>
            </div>
            <span className={apiAvailable ? 'badge online' : 'badge offline'}>
              {apiAvailable ? 'API Connected' : 'API Offline'}
            </span>
          </div>

          {errorMessage ? <p className="message error">{errorMessage}</p> : null}
          {statusMessage ? <p className="message success">{statusMessage}</p> : null}

          <form className="editor-form" onSubmit={handleSave}>
            <h3>{editingRecordId ? 'Edit Record' : 'Create Record'}</h3>
            <label>
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Monthly Payroll Policy"
                disabled={!apiAvailable}
              />
            </label>
            <label>
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={2}
                placeholder="Short description"
                disabled={!apiAvailable}
              />
            </label>
            <label>
              JSON Data
              <textarea
                value={jsonData}
                onChange={(event) => setJsonData(event.target.value)}
                rows={8}
                className="json-input"
                disabled={!apiAvailable}
              />
            </label>
            <div className="actions">
              <button type="submit" disabled={!apiAvailable || isSaving}>
                {isSaving ? 'Saving...' : editingRecordId ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={resetForm} disabled={!apiAvailable || isSaving}>
                Clear
              </button>
            </div>
          </form>

          <div className="records">
            <h3>Records</h3>
            {isLoadingRecords ? <p>Loading records...</p> : null}
            {!isLoadingRecords && records.length === 0 ? <p>No records found for this module.</p> : null}
            {!isLoadingRecords && records.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Updated (UTC)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id}>
                      <td>{record.title}</td>
                      <td>{new Date(record.updatedAtUtc).toLocaleString()}</td>
                      <td>
                        <div className="row-actions">
                          <button type="button" onClick={() => handleEdit(record)}>
                            Edit
                          </button>
                          <button type="button" onClick={() => handleDelete(record)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </div>
        </section>
      </section>
    </main>
  )
}

export default App
