import Welcome from './components/Welcome.jsx'
import './App.css'

const studentInfo = {
  name: 'Your Name',
  rollNumber: 'CS2026-001',
  course: 'B.Tech in Computer Science',
  department: 'Computer Science & Engineering',
  semester: 'Semester 4',
  college: 'Your College / University',
  email: 'student@example.edu',
}

function App() {
  return (
    <main className="app">
      <Welcome student={studentInfo} />
    </main>
  )
}

export default App
