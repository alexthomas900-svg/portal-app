import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { CalendarPlus, CalendarRange, History, Save, Send, UserCheck } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import type { Application, ApplicationCycle, ApplicationType, PromotionType } from '../../types'
import {
  assignReviewers,
  createApplicationCycle,
  getApplicationCycles,
  getAuditEvents,
  getConflictDeclarations,
  getReviewers,
  sendApplicantNotification,
  updateApplicationCycle,
  type ApplicationAssignment,
  type AuditEvent,
  type ConflictDeclaration,
  type ReviewerAccount,
} from '../../services/workflows'

interface Props {
  applications: Application[]
}

function localDateTime(offsetDays = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

const cycleDocumentDefaults: Record<ApplicationType, string[]> = {
  promotion: [
    'coverLetter', 'researchStatement', 'phdDegree', 'phdTranscript', 'hecAttestation',
    'mastersDegree', 'mastersTranscript', 'selfEvaluationForm', 'chairEvaluation', 'deanEvaluation',
    'courseOutlines', 'assignments', 'teachingSupportDocs', 'abstractsPdf', 'updatedCV',
  ],
  contract_renewal: ['coverLetter', 'updatedCV'],
  self_evaluation: ['annualEvalDocs'],
}

export default function WorkflowManagement({ applications }: Props) {
  const { profile } = useAuth()
  const [cycles, setCycles] = useState<ApplicationCycle[]>([])
  const [reviewers, setReviewers] = useState<ReviewerAccount[]>([])
  const [selectedAppId, setSelectedAppId] = useState('')
  const [assignments, setAssignments] = useState<ApplicationAssignment>({
    internalReviewer1Uid: '',
    internalReviewer2Uid: '',
    externalReviewerUid: null,
  })
  const [conflicts, setConflicts] = useState<ConflictDeclaration[]>([])
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([])
  const [notificationType, setNotificationType] = useState<'clarification_request' | 'missing_documents' | 'application_update'>('clarification_request')
  const [notificationMessage, setNotificationMessage] = useState('')
  const [cycleType, setCycleType] = useState<ApplicationType>('self_evaluation')
  const [promotionType, setPromotionType] = useState<PromotionType>('associate_professor')
  const [cycleName, setCycleName] = useState('')
  const [academicYear, setAcademicYear] = useState(String(new Date().getFullYear()))
  const [opensAt, setOpensAt] = useState(localDateTime())
  const [closesAt, setClosesAt] = useState(localDateTime(30))
  const [requiredDocuments, setRequiredDocuments] = useState<string[]>(cycleDocumentDefaults.self_evaluation)
  const [error, setError] = useState('')

  const actorNames = new Map([...reviewers, ...(profile ? [profile] : [])].map((person) => [person.uid, person.displayName]))
  const applicantNames = new Map(applications.map((application) => [application.id, application.applicantName]))
  const selectedApp = applications.find((application) => application.id === selectedAppId)
  const internalReviewers = useMemo(() => reviewers.filter((reviewer) => reviewer.role === 'internal_reviewer'), [reviewers])
  const externalReviewers = useMemo(() => reviewers.filter((reviewer) => reviewer.role === 'external_reviewer'), [reviewers])

  const loadWorkflows = async () => {
    try {
      const [loadedCycles, loadedReviewers, loadedAudit] = await Promise.all([
        getApplicationCycles(),
        getReviewers(),
        getAuditEvents(),
      ])
      setCycles(loadedCycles)
      setReviewers(loadedReviewers)
      setAuditEvents(loadedAudit)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load workflow settings.')
    }
  }

  useEffect(() => { void loadWorkflows() }, [])

  useEffect(() => {
    const application = applications.find((item) => item.id === selectedAppId)
    const existing = application?.assignments
    setAssignments({
      internalReviewer1Uid: existing?.internalReviewer1Uid ?? '',
      internalReviewer2Uid: existing?.internalReviewer2Uid ?? '',
      externalReviewerUid: existing?.externalReviewerUid ?? null,
    })
    if (selectedAppId) {
      getConflictDeclarations(selectedAppId).then(setConflicts).catch(() => setConflicts([]))
    } else {
      setConflicts([])
    }
  }, [selectedAppId, applications])

  const handleCreateCycle = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await createApplicationCycle({
        name: cycleName,
        applicationType: cycleType,
        ...(cycleType === 'promotion' ? { promotionType } : {}),
        academicYear,
        opensAt: new Date(opensAt).toISOString(),
        closesAt: new Date(closesAt).toISOString(),
        requiredDocuments,
      })
      setCycleName('')
      await loadWorkflows()
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Failed to create cycle.')
    }
  }

  const handleSaveAssignments = async () => {
    if (!selectedAppId) return
    setError('')
    try {
      await assignReviewers(selectedAppId, assignments)
      setAssignments((current) => ({
        ...current,
        internalReviewer1Status: 'assigned',
        internalReviewer2Status: 'assigned',
        ...(current.externalReviewerUid ? { externalReviewerStatus: 'assigned' as const } : {}),
      }))
      await loadWorkflows()
    } catch (assignmentError) {
      setError(assignmentError instanceof Error ? assignmentError.message : 'Failed to save reviewer assignments.')
    }
  }

  const handleSendNotification = async () => {
    if (!selectedAppId || !notificationMessage.trim()) return
    try {
      await sendApplicantNotification(selectedAppId, notificationType, notificationMessage)
      setNotificationMessage('')
      setError('')
    } catch (notificationError) {
      setError(notificationError instanceof Error ? notificationError.message : 'Failed to send notification.')
    }
  }

  return (
    <section className="mt-10 grid items-start gap-6 xl:grid-cols-2">
      {error && <p role="alert" className="p-3 rounded-lg bg-danger-light text-danger text-sm xl:col-span-2">{error}</p>}
      <div className="card p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text mb-4"><CalendarRange className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" /> Application Cycles</h2>
        <form onSubmit={handleCreateCycle} className="grid gap-4 sm:grid-cols-2">
          <label className={`text-sm text-text-secondary ${cycleType === 'promotion' ? '' : 'sm:col-span-2'}`}>
            Cycle name
            <input value={cycleName} onChange={(event) => setCycleName(event.target.value)} required className="mt-1" placeholder="Annual evaluation 2026" />
          </label>
          <label className="text-sm text-text-secondary">
            Application type
            <select
              value={cycleType}
              onChange={(event) => {
                const type = event.target.value as ApplicationType
                setCycleType(type)
                setRequiredDocuments(cycleDocumentDefaults[type])
              }}
              className="mt-1"
            >
              <option value="self_evaluation">Annual self-evaluation</option>
              <option value="promotion">Promotion</option>
              <option value="contract_renewal">Contract renewal</option>
            </select>
          </label>
          {cycleType === 'promotion' && (
            <label className="text-sm text-text-secondary">
              Promotion level
              <select value={promotionType} onChange={(event) => setPromotionType(event.target.value as PromotionType)} className="mt-1">
                <option value="associate_professor">Associate Professor</option>
                <option value="full_professor">Professor</option>
              </select>
            </label>
          )}
          <label className="text-sm text-text-secondary">
            Academic year
            <input value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} required className="mt-1" />
          </label>
          <label className="text-sm text-text-secondary">
            Opens
            <input type="datetime-local" value={opensAt} onChange={(event) => setOpensAt(event.target.value)} required className="mt-1" />
          </label>
          <label className="text-sm text-text-secondary">
            Closes
            <input type="datetime-local" value={closesAt} onChange={(event) => setClosesAt(event.target.value)} required className="mt-1" />
          </label>
          <label className="text-sm text-text-secondary sm:col-span-2">
            Required document keys (comma-separated)
            <input value={requiredDocuments.join(', ')} onChange={(event) => setRequiredDocuments(event.target.value.split(',').map((item) => item.trim()).filter(Boolean))} className="mt-1" />
          </label>
          <button type="submit" className="btn-primary justify-self-start"><CalendarPlus className="w-4 h-4" aria-hidden="true" /> Create Cycle</button>
        </form>
        <div className="divide-y divide-border mt-6 border-t border-border">
          {cycles.map((cycle) => (
            <div key={cycle.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1 basis-64">
                <p className="text-sm font-medium text-text">{cycle.name} · {cycle.academicYear}</p>
                <p className="text-sm text-text-secondary first-letter:uppercase">
                  {cycle.applicationType === 'promotion' ? `${cycle.promotionType === 'full_professor' ? 'Professor' : 'Associate Professor'} promotion` : cycle.applicationType.replace(/_/g, ' ')}
                  {' · '}{new Date(cycle.opensAt).toLocaleDateString()} – {new Date(cycle.closesAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={async () => {
                  try {
                    await updateApplicationCycle({ ...cycle, isOpen: !cycle.isOpen })
                    await loadWorkflows()
                  } catch (updateError) {
                    setError(updateError instanceof Error ? updateError.message : 'Failed to update cycle.')
                  }
                }}
                className={cycle.isOpen ? 'btn-secondary btn-sm' : 'btn-primary btn-sm'}
              >
                {cycle.isOpen ? 'Close Cycle' : 'Open Cycle'}
              </button>
            </div>
          ))}
          {cycles.length === 0 && <p className="py-3 text-sm text-text-dim">No cycles configured.</p>}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text mb-4"><UserCheck className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" /> Reviewer Assignment and Conflict Declarations</h2>
        <label className="block text-sm text-text-secondary mb-3">
          Application
          <select value={selectedAppId} onChange={(event) => setSelectedAppId(event.target.value)} className="mt-1">
            <option value="">Select an application</option>
            {applications.filter((application) => application.status !== 'draft').map((application) => (
              <option key={application.id} value={application.id}>
                {application.applicantName} · {application.id}
              </option>
            ))}
          </select>
        </label>
        {selectedApp && (
          <>
            <p className="text-sm text-text-secondary mb-4">
              Progress: Reviewer 1 {assignments.internalReviewer1Status ?? selectedApp.assignments?.internalReviewer1Status ?? 'not assigned'} ·
              Reviewer 2 {assignments.internalReviewer2Status ?? selectedApp.assignments?.internalReviewer2Status ?? 'not assigned'}
              {(assignments.externalReviewerUid || selectedApp.assignments?.externalReviewerUid) &&
                ` · External ${assignments.externalReviewerStatus ?? selectedApp.assignments?.externalReviewerStatus ?? 'assigned'}`}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2].map((slot) => (
                <label key={slot} className="text-sm text-text-secondary">
                  Internal Reviewer {slot}
                  <select
                    value={slot === 1 ? assignments.internalReviewer1Uid : assignments.internalReviewer2Uid}
                    onChange={(event) => setAssignments((current) => ({
                      ...current,
                      [slot === 1 ? 'internalReviewer1Uid' : 'internalReviewer2Uid']: event.target.value,
                    }))}
                    className="mt-1"
                  >
                    <option value="">Select reviewer</option>
                    {internalReviewers.map((reviewer) => <option key={reviewer.uid} value={reviewer.uid}>{reviewer.displayName}</option>)}
                  </select>
                </label>
              ))}
              {selectedApp.applicationType === 'promotion' && selectedApp.promotionType === 'full_professor' && (
                <label className="text-sm text-text-secondary">
                  External Reviewer
                  <select value={assignments.externalReviewerUid ?? ''} onChange={(event) => setAssignments((current) => ({ ...current, externalReviewerUid: event.target.value || null }))} className="mt-1">
                    <option value="">None selected</option>
                    {externalReviewers.map((reviewer) => <option key={reviewer.uid} value={reviewer.uid}>{reviewer.displayName}</option>)}
                  </select>
                </label>
              )}
            </div>
            <button onClick={handleSaveAssignments} className="btn-primary mt-4"><Save className="w-4 h-4" aria-hidden="true" /> Save Assignments</button>
            <div className="mt-4">
              <h3 className="text-sm font-medium text-text">Conflict declarations</h3>
              {conflicts.length === 0 ? <p className="text-sm text-text-dim mt-1">No conflicts declared.</p> : (
                <ul className="mt-2 space-y-2">
                  {conflicts.map((conflict) => <li key={conflict.id} className="text-sm text-warning">{conflict.id}: {conflict.explanation}</li>)}
                </ul>
              )}
            </div>
            <div className="mt-4 border-t border-border pt-4">
              <h3 className="text-sm font-medium text-text mb-2">Applicant communication</h3>
              <select aria-label="Message type" value={notificationType} onChange={(event) => setNotificationType(event.target.value as typeof notificationType)} className="mb-2">
                <option value="clarification_request">Request clarification</option>
                <option value="missing_documents">Request missing documents</option>
                <option value="application_update">Application update</option>
              </select>
              <textarea aria-label="Message to applicant" value={notificationMessage} onChange={(event) => setNotificationMessage(event.target.value)} maxLength={1000} rows={2} placeholder="Message to applicant (no reviewer details or scores)" />
              <button onClick={handleSendNotification} disabled={!notificationMessage.trim()} className="btn-secondary btn-sm mt-2"><Send className="w-4 h-4" aria-hidden="true" /> Send Applicant Notification</button>
            </div>
          </>
        )}
      </div>
      <div className="card p-5 xl:col-span-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text mb-3"><History className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" /> Recent Audit Activity</h2>
        <ul className="divide-y divide-border max-h-96 overflow-y-auto" tabIndex={0} aria-label="Recent audit activity">
          {auditEvents.slice(0, 20).map((event) => {
            const timestamp = typeof event.createdAt === 'string'
              ? event.createdAt
              : (event.createdAt.seconds ?? event.createdAt._seconds ?? 0) * 1000
            return (
              <li key={event.id} className="grid gap-x-4 py-2.5 pr-3 text-sm text-text-secondary sm:grid-cols-[1fr_1fr_auto]">
                <span className="font-medium text-text first-letter:uppercase">{event.action.replace(/_/g, ' ')}</span>
                <span className="min-w-0 break-words" title={event.applicationId ? `Application ${event.applicationId}` : undefined}>
                  {event.applicationId ? applicantNames.get(event.applicationId) ?? event.applicationId : '—'}
                  {' · by '}
                  <span title={event.actorUid}>{actorNames.get(event.actorUid) ?? event.actorUid}</span>
                </span>
                <time className="tabular-nums" dateTime={new Date(timestamp).toISOString()}>{new Date(timestamp).toLocaleString()}</time>
              </li>
            )
          })}
          {auditEvents.length === 0 && <li className="py-2 text-sm text-text-dim">No audit activity recorded.</li>}
        </ul>
      </div>
    </section>
  )
}
