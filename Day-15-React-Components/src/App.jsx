import Header from './components/Header.jsx'
import Welcome from './components/Welcome.jsx'
import StudentList from './components/StudentList.jsx'
import StudentDetails from './components/StudentDetails.jsx'
import Footer from './components/Footer.jsx'
import './App.css'

function App() {
  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <div className="container main-stack">
          <Welcome />
          <StudentList />
          <StudentDetails />
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default App
