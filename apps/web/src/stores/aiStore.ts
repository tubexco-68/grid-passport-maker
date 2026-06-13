import { create } from 'zustand'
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

const initial = {
  isProcessing: false,
  faceDetected: false,
  faceCount: 0,
  complianceScore: 0,
  isDetecting: false,
  isRemovingBackground: false,
  isEnhancing: false,
  complianceResult: null as ComplianceCheck | null,
}

export const useAIStore = create<AIState>((set) => ({
  ...initial,
  setProcessing: (isProcessing) => set({ isProcessing }),
  setFaceDetected: (faceDetected) => set({ faceDetected }),
  setFaceCount: (faceCount) => set({ faceCount }),
  setComplianceScore: (complianceScore) => set({ complianceScore }),
  setDetecting: (isDetecting) => set({ isDetecting }),
  setRemovingBackground: (isRemovingBackground) => set({ isRemovingBackground }),
  setEnhancing: (isEnhancing) => set({ isEnhancing }),
  setComplianceResult: (complianceResult) => set({ complianceResult }),
  reset: () => set(initial),
}))
