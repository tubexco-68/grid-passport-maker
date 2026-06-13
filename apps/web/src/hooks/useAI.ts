import { useCallback, useRef } from 'react'
import { useAIStore } from '../stores/aiStore'
import {
  createFaceDetectionEngine,
  createBackgroundRemovalEngine,
  createEnhancementEngine,
  createComplianceChecker,
  type FaceDetectionEngine,
  type BackgroundRemovalEngine,
  type EnhancementEngine,
  type ComplianceChecker,
  type FaceResult,
  type ComplianceCheck,
} from '@grid-passport-maker/ai-engine'

const faceEngine: FaceDetectionEngine = createFaceDetectionEngine()
const bgEngine: BackgroundRemovalEngine = createBackgroundRemovalEngine()
const enhanceEngine: EnhancementEngine = createEnhancementEngine()
const complianceEngine: ComplianceChecker = createComplianceChecker()

export function useFaceDetection() {
  const {
    setDetecting,
    setFaceDetected,
    setFaceCount,
    setComplianceScore,
    setComplianceResult,
    reset,
  } = useAIStore()
  const loadedRef = useRef(false)

  const ensureLoaded = useCallback(async () => {
    if (!loadedRef.current) {
      await faceEngine.load()
      loadedRef.current = true
    }
  }, [])

  const detectFaces = useCallback(
    async (
      imageElement: HTMLImageElement | HTMLVideoElement
    ): Promise<FaceResult[] | null> => {
      setDetecting(true)
      reset()

      try {
        await ensureLoaded()
        const results = await faceEngine.detect(imageElement)
        setFaceDetected(results.length > 0)
        setFaceCount(results.length)
        return results
      } catch (error) {
        console.error('Face detection failed:', error)
        return null
      } finally {
        setDetecting(false)
      }
    },
    [setDetecting, setFaceDetected, setFaceCount, reset, ensureLoaded]
  )

  const detectAndCheck = useCallback(
    async (
      imageElement: HTMLImageElement
    ): Promise<{ faces: FaceResult[] | null; compliance: ComplianceCheck | null }> => {
      setDetecting(true)
      reset()

      try {
        await ensureLoaded()
        const faces = await faceEngine.detect(imageElement)
        setFaceDetected(faces.length > 0)
        setFaceCount(faces.length)

        if (faces.length > 0) {
          const compliance = await complianceEngine.check(imageElement, faces[0])
          setComplianceScore(compliance.overallScore)
          setComplianceResult(compliance)
          return { faces, compliance }
        }

        return { faces, compliance: null }
      } catch (error) {
        console.error('Face detection/compliance failed:', error)
        return { faces: null, compliance: null }
      } finally {
        setDetecting(false)
      }
    },
    [setDetecting, setFaceDetected, setFaceCount, setComplianceScore, setComplianceResult, reset, ensureLoaded]
  )

  return { detectFaces, detectAndCheck, ensureLoaded }
}

export function useBackgroundRemoval() {
  const { setRemovingBackground } = useAIStore()
  const loadedRef = useRef(false)

  const removeBackground = useCallback(
    async (imageElement: HTMLImageElement) => {
      setRemovingBackground(true)
      try {
        if (!loadedRef.current) {
          await bgEngine.load()
          loadedRef.current = true
        }
        const result = await bgEngine.remove(imageElement)
        return result.mask
      } catch (error) {
        console.error('Background removal failed:', error)
        throw error
      } finally {
        setRemovingBackground(false)
      }
    },
    [setRemovingBackground]
  )

  return { removeBackground }
}

export function useEnhancement() {
  const { setEnhancing } = useAIStore()

  const enhance = useCallback(
    (
      imageData: ImageData,
      options?: {
        brightness?: number
        contrast?: number
        saturation?: number
        denoise?: boolean
      }
    ) => {
      setEnhancing(true)
      try {
        const result = enhanceEngine.enhance(imageData, options || {})
        return result
      } finally {
        setEnhancing(false)
      }
    },
    [setEnhancing]
  )

  return { enhance }
}

export function useComplianceCheck() {
  const { setProcessing, setComplianceScore, setComplianceResult } = useAIStore()

  const check = useCallback(
    async (
      imageElement: HTMLImageElement,
      faceResult: FaceResult
    ): Promise<ComplianceCheck | null> => {
      setProcessing(true)
      try {
        const result = await complianceEngine.check(imageElement, faceResult)
        setComplianceScore(result.overallScore)
        setComplianceResult(result)
        return result
      } catch (error) {
        console.error('Compliance check failed:', error)
        return null
      } finally {
        setProcessing(false)
      }
    },
    [setProcessing, setComplianceScore, setComplianceResult]
  )

  return { check }
}
