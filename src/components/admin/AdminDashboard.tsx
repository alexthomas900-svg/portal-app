import { useEffect, useState } from 'react'
import { CircleCheck, Download, Files, Gavel, Hourglass, PencilLine, Printer, Send, Trash2 } from 'lucide-react'
import { getAllApplications, updateApplicationStatus, deleteApplication } from '../../services/applications'
import StatStrip from '../shared/StatStrip'
import StatusBadge from '../shared/StatusBadge'
import {
  formatApplicationTypeLabel,
  formatPromotionLabel,
  type Application,
  type ApplicationStatus,
} from '../../types'
import WorkflowManagement from './WorkflowManagement'
import { downloadCsv, printPdfReport } from '../../utils/reports'

export default function AdminDashboard() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all')
  const [typeFilter, setTypeFilter] = useState<Application['applicationType'] | 'all'>('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [decisionFilter, setDecisionFilter] = useState('all')

  useEffect(() => {
    loadApplications()
  }, [])

  const loadApplications = async () => {
    try {
      const apps = await getAllApplications()
      setApplications(apps)
    } catch (err) {
      console.error('Failed to load admin applications:', err)
      setApplications([])
      setError(err instanceof Error ? err.message : 'Failed to load applications.')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (appId: string, status: ApplicationStatus) => {
    await updateApplicationStatus(appId, status)
    await loadApplications()
  }

  const handleDelete = async (appId: string) => {
    if (!window.confirm('Are you sure you want to delete this application?')) return
    await deleteApplication(appId)
    await loadApplications()
  }

  const filtered = applications.filter((application) =>
    (filter === 'all' || application.status === filter) &&
    (typeFilter === 'all' || application.applicationType === typeFilter) &&
    (departmentFilter === 'all' || application.personalInfo.department === departmentFilter) &&
    (yearFilter === 'all' || (application.academicYear ?? application.annualEvaluation?.evaluationYear) === yearFilter) &&
    (decisionFilter === 'all' || (application.finalDecision ?? '') === decisionFilter),
  )
  const departments = [...new Set(applications.map((application) => application.personalInfo.department).filter(Boolean))]
  const years = [...new Set(applications.map((application) => application.academicYear ?? application.annualEvaluation?.evaluationYear).filter((year): year is string => Boolean(year)))]

  const stats = {
    total: applications.length,
    draft: applications.filter((a) => a.status === 'draft').length,
    submitted: applications.filter((a) => a.status === 'submitted').length,
    underReview: applications.filter((a) => a.status === 'under_review').length,
    reviewed: applications.filter((a) => a.status === 'reviewed').length,
    decided: applications.filter((a) => a.status === 'decision_made').length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-danger-light border border-danger/25 text-danger text-sm">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text">Admin Dashboard</h1>
          <p className="text-text-secondary mt-1">
            Full system overview. Manage applications, reviewers, and reports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => downloadCsv('faculty-portal-report.csv', [
              ['Reference', 'Applicant', 'Email', 'Application Type', 'Promotion Type', 'Department', 'Designation', 'Status', 'Academic Year', 'Final Decision', 'Internal Reviewer 1', 'Internal Reviewer 2', 'External Reviewer'],
              ...filtered.map((app) => [
                app.id,
                app.applicantName,
                app.applicantEmail,
                app.applicationType,
                app.applicationType === 'promotion' ? app.promotionType : '',
                app.personalInfo.department,
                app.personalInfo.currentDesignation,
                app.status,
                app.academicYear ?? app.annualEvaluation?.evaluationYear ?? '',
                app.finalDecision ?? '',
                app.assignments?.internalReviewer1Uid ?? '',
                app.assignments?.internalReviewer2Uid ?? '',
                app.assignments?.externalReviewerUid ?? '',
              ]),
            ])}
            className="btn-secondary btn-sm"
          >
            <Download className="w-4 h-4" /> Export Excel-compatible CSV
          </button>
          <button
            onClick={() => printPdfReport('Institutional Application Report', filtered.map((app) => ({
              label: `${app.applicantName} · ${app.id}`,
              value: [
                `${app.applicationType}${app.applicationType === 'promotion' ? ` (${formatPromotionLabel(app.promotionType)})` : ''}`,
                `Department: ${app.personalInfo.department || '—'}`,
                `Designation: ${app.personalInfo.currentDesignation || '—'}`,
                `Status: ${app.status}`,
                `Final decision: ${app.finalDecision ?? 'Pending'}`,
              ].join('\n'),
            })))}
            className="btn-secondary btn-sm"
          >
            <Printer className="w-4 h-4" /> Print / Save report as PDF
          </button>
        </div>

      </div>

      <StatStrip
        label="Filter applications by status"
        stats={[
          { icon: Files, label: 'Total', value: stats.total, status: 'all' as const },
          { icon: PencilLine, label: 'Draft', value: stats.draft, status: 'draft' as const },
          { icon: Send, label: 'Submitted', value: stats.submitted, status: 'submitted' as const },
          { icon: Hourglass, label: 'Under Review', value: stats.underReview, status: 'under_review' as const },
          { icon: CircleCheck, label: 'Reviewed', value: stats.reviewed, status: 'reviewed' as const },
          { icon: Gavel, label: 'Decided', value: stats.decided, status: 'decision_made' as const },
        ].map(({ status, ...stat }) => ({ ...stat, selected: filter === status, onSelect: () => setFilter(status) }))}
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mb-4">
        <h2 className="text-lg font-semibold text-text">Applications</h2>
        <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:flex-wrap sm:w-auto">
        <select aria-label="Application type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)} className="sm:w-auto py-1.5">
          <option value="all">All types</option>
          <option value="self_evaluation">Annual evaluation</option>
          <option value="promotion">Promotion</option>
          <option value="contract_renewal">Contract renewal</option>
        </select>
        <select aria-label="Department" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} className="sm:w-auto py-1.5">
          <option value="all">All departments</option>
          {departments.map((department) => <option key={department} value={department}>{department}</option>)}
        </select>
        <select aria-label="Academic year" value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} className="sm:w-auto py-1.5">
          <option value="all">All academic years</option>
          {years.map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
        <select aria-label="Decision" value={decisionFilter} onChange={(event) => setDecisionFilter(event.target.value)} className="sm:w-auto py-1.5">
          <option value="all">All decisions</option>
          {['approved', 'not_approved', 'deferred', 'returned_for_information'].map((decision) => <option key={decision} value={decision}>{decision.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())}</option>)}
        </select>
        </div>
      </div>

      {/* Applications table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-alt">
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Applicant</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Type</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Department</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Status</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Date</th>
                <th className="text-right px-4 py-3 font-medium text-text-secondary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app.id} className="border-b border-border last:border-b-0 hover:bg-surface-hover">
                  <td className="px-4 py-3">
                    <p className="font-medium text-text">{app.applicantName}</p>
                    <p className="text-xs text-text-dim">{app.applicantEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {app.applicationType === 'promotion'
                      ? `${formatPromotionLabel(app.promotionType)} Promotion`
                      : formatApplicationTypeLabel(app.applicationType)}
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {app.personalInfo.department || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(app.id, e.target.value as ApplicationStatus)
                        }
                        aria-label={`Change status for ${app.applicantName}`}
                        className="w-auto py-1.5"
                      >
                        <option value="draft">Draft</option>
                        <option value="submitted">Submitted</option>
                        <option value="under_review">Under Review</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="decision_made">Decision Made</option>
                      </select>
                      <button
                        onClick={() => handleDelete(app.id)}
                        className="p-2 rounded-lg cursor-pointer hover:bg-danger-light text-text-dim hover:text-danger"
                        title="Delete"
                        aria-label={`Delete application from ${app.applicantName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-text-dim">
                    No applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <WorkflowManagement applications={applications} />
    </div>
  )
}
