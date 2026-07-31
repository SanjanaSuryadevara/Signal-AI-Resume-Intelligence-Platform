import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import { ResumeProvider } from './store.jsx'
import Home from './pages/Home.jsx'
import Match from './pages/Match.jsx'
import Improve from './pages/Improve.jsx'
import Build from './pages/Build.jsx'

export default function App() {
  return (
    <ResumeProvider>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/match" element={<Match />} />
          <Route path="/improve" element={<Improve />} />
          <Route path="/build" element={<Build />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-6xl px-6 py-10 label-eyebrow border-t border-line mt-10">
        Signal — built with FastAPI, React, and the Claude API.
      </footer>
    </ResumeProvider>
  )
}
