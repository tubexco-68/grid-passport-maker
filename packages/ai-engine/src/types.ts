import { z } from 'zod'

export interface FaceResult {
  box: {
    x: number
    y: number
    width: number
    height: number
  }
  score: number
  landmarks: Array<{ x: number; y: number }>
  time: number
}

export interface BackgroundRemovalResult {
  mask: ImageData
  processingTime: number
}

export interface EnhancementOptions {
  brightness?: number
  contrast?: number
  saturation?: number
  denoise?: boolean
}

export interface ComplianceCheck {
  faceDetected: boolean
  faceSizeRatio: number
  eyePosition: 'correct' | 'too_high' | 'too_low' | 'not_found'
  headTilt: 'none' | 'slight' | 'excessive' | 'not_found'
  backgroundValid: boolean
  shadowsDetected: boolean
  expression: 'neutral' | 'smile' | 'other'
  glassesDetected: boolean
  recommendations: string[]
}
