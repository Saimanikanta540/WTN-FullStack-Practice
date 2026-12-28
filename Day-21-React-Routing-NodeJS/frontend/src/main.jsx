import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthProvider.jsx'
import StudentProvider from './context/StudentProvider.jsx'
import CourseProvider from './context/CourseProvider.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <StudentProvider>
          <CourseProvider>
            <App />
          </CourseProvider>
        </StudentProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
