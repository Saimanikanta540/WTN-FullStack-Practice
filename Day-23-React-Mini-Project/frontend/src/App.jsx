import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar.jsx'
import Header from './components/layout/Header.jsx'
import Footer from './components/layout/Footer.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import StudentLayout from './layouts/StudentLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import StudentDirectoryPage from './pages/students/StudentDirectoryPage.jsx'
import StudentRegistrationPage from './pages/students/StudentRegistrationPage.jsx'
import StudentSummaryPage from './pages/students/StudentSummaryPage.jsx'
import StudentProfilePage from './pages/students/StudentProfilePage.jsx'
import StudentEditPage from './pages/students/StudentEditPage.jsx'
import CoursesPage from './pages/CoursesPage.jsx'
import MarksPage from './pages/MarksPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import LearningLabPage from './pages/LearningLabPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './App.css'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="edu-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="edu-main-col">
        <Header
          isSidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />

        <main className="edu-content">
          <div className="edu-content-inner">
            <Routes>
              <Route path="/" element={<HomePage />} />

              {/* Protected Nested Student Routes */}
              <Route
                path="/students"
                element={
                  <ProtectedRoute>
                    <StudentLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<StudentDirectoryPage />} />
                <Route path="register" element={<StudentRegistrationPage />} />
                <Route path="summary" element={<StudentSummaryPage />} />
                <Route path=":studentId" element={<StudentProfilePage />} />
                <Route path=":studentId/edit" element={<StudentEditPage />} />
              </Route>

              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/marks" element={<MarksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/learning-lab" element={<LearningLabPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  )
}

export default App
