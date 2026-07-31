import React, { createContext, useContext, useState } from 'react'

const ResumeContext = createContext(null)

export function ResumeProvider({ children }) {
  const [resumeText, setResumeText] = useState('')
  const [fileName, setFileName] = useState('')
  const [parsed, setParsed] = useState(null)
  const [atsResult, setAtsResult] = useState(null)

  const value = {
    resumeText, setResumeText,
    fileName, setFileName,
    parsed, setParsed,
    atsResult, setAtsResult,
    hasResume: resumeText.trim().length > 0,
  }

  return <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>
}

export function useResume() {
  const ctx = useContext(ResumeContext)
  if (!ctx) throw new Error('useResume must be used within ResumeProvider')
  return ctx
}
