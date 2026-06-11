import { useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAI } from '../contexts/AIContext'

export function useFaceDetection() {
  const { setDetecting, setFaceDetected, setFaceCount, reset } = useAI()

  const detectFaces = useCallback(async (imageElement: HTMLImageElement) => {
    setDetecting(true)
    reset()

    try {
      const response = await fetch('/api/detect-faces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageElement.toDataURL() })
      })

      const result = await response.json()
      setFaceDetected(result.detected)
      setFaceCount(result.count)

      return result
    } catch (error) {
      console.error('Face detection failed:', error)
      return null
    } finally {
      setDetecting(false)
    }
  }, [setDetecting, setFaceDetected, setFaceCount, reset])

  return { detectFaces }
}

export function useBackgroundRemoval() {
  const { setRemovingBackground } = useAI()

  const removeBackground = useCallback(async (imageElement: HTMLImageElement) => {
    setRemovingBackground(true)

    try {
      const response = await fetch('/api/remove-background', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageElement.toDataURL() })
      })

      const result = await response.json()
      return result.mask
    } catch (error) {
      console.error('Background removal failed:', error)
      throw error
    } finally {
      setRemovingBackground(false)
    }
  }, [setRemovingBackground])

  return { removeBackground }
}
