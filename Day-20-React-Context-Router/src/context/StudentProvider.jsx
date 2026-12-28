import { useCallback, useMemo, useState } from 'react'
import { students as sampleStudents } from '../data/students.js'
import { StudentContext } from './StudentContext.js'

function StudentProvider({ children }) {
  // Registrations remain in memory only: preserved across routes, cleared on full refresh.
  const [registeredStudents, setRegisteredStudents] = useState([])
  const [latestRegistration, setLatestRegistration] = useState(null)

  const registerStudent = useCallback((sanitizedData, formType) => {
    const newRecord = {
      id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...sanitizedData,
      formType,
      registeredAt: new Date().toLocaleString(),
    }
    setRegisteredStudents((prev) => [newRecord, ...prev])
    setLatestRegistration(newRecord)
    return newRecord
  }, [])

  const value = useMemo(() => {
    const existingDuplicateRecords = [
      ...sampleStudents.map((student) => ({ email: student.email })),
      ...registeredStudents,
    ]
    const departments = [
      ...new Set(sampleStudents.map((student) => student.department)),
    ]
    const allDepartmentsCount = new Set([
      ...sampleStudents.map((student) => student.department),
      ...registeredStudents.map((student) => student.department),
    ]).size

    return {
      sampleStudents,
      registeredStudents,
      latestRegistration,
      registerStudent,
      existingDuplicateRecords,
      departments,
      originalStudentCount: sampleStudents.length,
      registeredStudentCount: registeredStudents.length,
      totalStudentCount: sampleStudents.length + registeredStudents.length,
      allDepartmentsCount,
    }
  }, [registeredStudents, latestRegistration, registerStudent])

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}

export default StudentProvider
