import { Route, Routes } from 'react-router-dom'
import Header from './components/layout/Header.jsx'
import Footer from './components/layout/Footer.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import StudentLayout from './layouts/StudentLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import StudentDirectoryPage from './pages/students/StudentDirectoryPage.jsx'
import StudentRegistrationPage from './pages/students/StudentRegistrationPage.jsx'
import StudentSummaryPage from './pages/students/StudentSummaryPage.jsx'
import StudentProfilePage from './pages/students/StudentProfilePage.jsx'
import CoursesPage from './pages/CoursesPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import LearningLabPage from './pages/LearningLabPage.jsx'
import NodeLabPage from './pages/NodeLabPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './App.css'

function App() {
  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <div className="container">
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
            </Route>

            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/learning-lab" element={<LearningLabPage />} />
            <Route path="/node-lab" element={<NodeLabPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default App
