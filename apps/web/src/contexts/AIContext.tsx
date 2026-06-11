import { createContext, useContext, useState, ReactNode } from 'react'

interface AIState {
  isProcessing: boolean
  faceDetected: boolean
  faceCount: number
  complianceScore: number
  isDetecting: boolean
  isRemovingBackground: boolean
  isEnhancing: boolean
}

interface AIContextType extends AIState {
  setProcessing: (processing: boolean) => void
  setFaceDetected: (detected: boolean) => void
  setFaceCount: (count: number) => void
  setComplianceScore: (score: number) => void
  setDetecting: (detecting: boolean) => void
  setRemovingBackground: (removing: boolean) => void
  setEnhancing: (enhancing: boolean) => void
  reset: () => void
}

const AIContext = createContext<AIContextType | undefined>(undefined)

export function AIProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AIState>({
    isProcessing: false,
    faceDetected: false,
    faceCount: 0,
    complianceScore: 0,
    isDetecting: false,
    isRemovingBackground: false,
    isEnhancing: false
  })

  const value: AIContextType = {
    ...state,
    setProcessing: (processing) => setState(prev => ({ ...prev, isProcessing: processing })),
    setFaceDetected: (faceDetected) => setState(prev => ({ ...prev, faceDetected })),
    setFaceCount: (faceCount) => setState(prev => ({ ...prev, faceCount })),
    setComplianceScore: (complianceScore) => setState(prev => ({ ...prev, complianceScore })),
    setDetecting: (isDetecting) => setState(prev => ({ ...prev, isDetecting })),
    setRemovingBackground: (isRemovingBackground) => setState(prev => ({ ...prev, isRemovingBackground })),
    setEnhancing: (isEnhancing) => setState(prev => ({ ...prev, isEnhancing })),
    reset: () => setState({
      isProcessing: false,
      faceDetected: false,
      faceCount: 0,
      complianceScore: 0,
      isDetecting: false,
      isRemovingBackground: false,
      isEnhancing: false
    })
  }

  return <AIContext.Provider value={value}>{children}</AIContext.Provider>
}

export function useAI() {
  const context = useContext(AIContext)
  if (!context) {
    throw new Error('useAI must be used within an AIProvider')
  }
  return context
}
