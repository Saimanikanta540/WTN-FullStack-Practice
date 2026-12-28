import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'
import ControlledRegistrationForm from '../../components/forms/ControlledRegistrationForm.jsx'
import UncontrolledRegistrationForm from '../../components/forms/UncontrolledRegistrationForm.jsx'
import SubmittedStudentDetails from '../../components/SubmittedStudentDetails.jsx'
import RegisteredStudents from '../../components/RegisteredStudents.jsx'

function StudentRegistrationPage() {
  const {
    registeredStudents,
    latestRegistration,
    registerStudent,
    existingDuplicateRecords,
  } = useStudents()
  const [formMode, setFormMode] = useState('controlled')
  const navigate = useNavigate()

  return (
    <div className="page-stack" data-testid="student-registration-page">
      <div className="panel-card registration-card">
        <div className="mode-switcher-header">
          <div className="segmented-tabs" role="tablist" aria-label="Registration form mode">
            <button
              type="button"
              role="tab"
              id="tab-controlled"
              aria-selected={formMode === 'controlled'}
              aria-controls="form-tabpanel"
              className={`tab-btn ${formMode === 'controlled' ? 'tab-btn--active' : ''}`}
              onClick={() => setFormMode('controlled')}
            >
              Controlled Form
            </button>
            <button
              type="button"
              role="tab"
              id="tab-uncontrolled"
              aria-selected={formMode === 'uncontrolled'}
              aria-controls="form-tabpanel"
              className={`tab-btn ${formMode === 'uncontrolled' ? 'tab-btn--active' : ''}`}
              onClick={() => setFormMode('uncontrolled')}
            >
              Uncontrolled Form
            </button>
          </div>
          <p className="mode-description">
            {formMode === 'controlled'
              ? 'Controlled Mode: React state drives every input value on change.'
              : 'Uncontrolled Mode: Browser DOM owns values; read via FormData on submit.'}
          </p>
        </div>

        <div
          id="form-tabpanel"
          role="tabpanel"
          aria-labelledby={formMode === 'controlled' ? 'tab-controlled' : 'tab-uncontrolled'}
        >
          {formMode === 'controlled' ? (
            <ControlledRegistrationForm
              existingRecords={existingDuplicateRecords}
              onRegisterStudent={registerStudent}
            />
          ) : (
            <UncontrolledRegistrationForm
              existingRecords={existingDuplicateRecords}
              onRegisterStudent={registerStudent}
            />
          )}
        </div>
      </div>

      {latestRegistration && (
        <div className="registered-action-stack">
          <SubmittedStudentDetails student={latestRegistration} />
          <div className="inline-profile-action">
            <button
              type="button"
              className="btn btn-primary"
              data-testid="view-registered-profile-btn"
              onClick={() => navigate(`/students/${latestRegistration.rollNumber}`)}
            >
              View Registered Student Profile ({latestRegistration.studentName}) &rarr;
            </button>
          </div>
        </div>
      )}

      <RegisteredStudents records={registeredStudents} />
    </div>
  )
}

export default StudentRegistrationPage
