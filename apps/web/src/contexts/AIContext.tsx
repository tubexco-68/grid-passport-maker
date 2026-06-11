import { createContext, useContext, useState, ReactNode, useCallback } from 'react'
import type { ComplianceCheck } from '@grid-passport-maker/ai-engine'

interface AIState {
  isProcessing: boolean
  faceDetected: boolean
  faceCount: number
  complianceScore: number
  isDetecting: boolean
  isRemovingBackground: boolean
  isEnhancing: boolean
  complianceResult: ComplianceCheck | null
}

interface AIContextType extends AIState {
  setProcessing: (processing: boolean) => void
  setFaceDetected: (detected: boolean) => void
  setFaceCount: (count: number) => void
  setComplianceScore: (score: number) => void
  setDetecting: (detecting: boolean) => void
  setRemovingBackground: (removing: boolean) => void
  setEnhancing: (enhancing: boolean) => void
  setComplianceResult: (result: ComplianceCheck | null) => void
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
    isEnhancing: false,
    complianceResult: null,
  })

  const setProcessing = useCallback(
    (processing: boolean) => setState(prev => ({ ...prev, isProcessing: processing })),
    []
  )
  const setFaceDetected = useCallback(
    (faceDetected: boolean) => setState(prev => ({ ...prev, faceDetected })),
    []
  )
  const setFaceCount = useCallback(
    (faceCount: number) => setState(prev => ({ ...prev, faceCount })),
    []
  )
  const setComplianceScore = useCallback(
    (complianceScore: number) => setState(prev => ({ ...prev, complianceScore })),
    []
  )
  const setDetecting = useCallback(
    (isDetecting: boolean) => setState(prev => ({ ...prev, isDetecting })),
    []
  )
  const setRemovingBackground = useCallback(
    (isRemovingBackground: boolean) => setState(prev => ({ ...prev, isRemovingBackground })),
    []
  )
  const setEnhancing = useCallback(
    (isEnhancing: boolean) => setState(prev => ({ ...prev, isEnhancing })),
    []
  )
  const setComplianceResult = useCallback(
    (complianceResult: ComplianceCheck | null) => setState(prev => ({ ...prev, complianceResult })),
    []
  )
  const reset = useCallback(
    () =>
      setState({
        isProcessing: false,
        faceDetected: false,
        faceCount: 0,
        complianceScore: 0,
        isDetecting: false,
        isRemovingBackground: false,
        isEnhancing: false,
        complianceResult: null,
      }),
    []
  )

  return (
    <AIContext.Provider
      value={{
        ...state,
        setProcessing,
        setFaceDetected,
        setFaceCount,
        setComplianceScore,
        setDetecting,
        setRemovingBackground,
        setEnhancing,
        setComplianceResult,
        reset,
      }}
    >
      {children}
    </AIContext.Provider>
  )
}

export function useAI() {
  const context = useContext(AIContext)
  if (!context) {
    throw new Error('useAI must be used within an AIProvider')
  }
  return context
}
