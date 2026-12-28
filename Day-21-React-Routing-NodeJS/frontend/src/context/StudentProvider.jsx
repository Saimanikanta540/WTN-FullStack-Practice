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

  const findStudentByRouteId = useCallback(
    (routeId) => {
      if (typeof routeId !== 'string' || routeId.trim() === '') {
        return null
      }
      const trimmed = routeId.trim()

      // 1. Match original sample student by numeric studentId
      const sampleMatch = sampleStudents.find((s) => String(s.studentId) === trimmed)
      if (sampleMatch) {
        return {
          ...sampleMatch,
          source: 'sample',
          routeId: String(sampleMatch.studentId),
        }
      }

      // 2. Match newly registered student by unique rollNumber or record id
      const regMatch = registeredStudents.find(
        (r) => String(r.rollNumber) === trimmed || r.id === trimmed,
      )
      if (regMatch) {
        return {
          ...regMatch,
          source: 'registered',
          routeId: String(regMatch.rollNumber),
        }
      }

      return null
    },
    [registeredStudents],
  )

  const value = useMemo(() => {
    const existingDuplicateRecords = [
      ...sampleStudents.map((student) => ({ email: student.email })),
      ...registeredStudents,
    ]
    const departments = [...new Set(sampleStudents.map((student) => student.department))]
    const allDepartmentsCount = new Set([
      ...sampleStudents.map((student) => student.department),
      ...registeredStudents.map((student) => student.department),
    ]).size

    return {
      sampleStudents,
      registeredStudents,
      latestRegistration,
      registerStudent,
      findStudentByRouteId,
      existingDuplicateRecords,
      departments,
      originalStudentCount: sampleStudents.length,
      registeredStudentCount: registeredStudents.length,
      totalStudentCount: sampleStudents.length + registeredStudents.length,
      allDepartmentsCount,
    }
  }, [registeredStudents, latestRegistration, registerStudent, findStudentByRouteId])

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}

export default StudentProvider
