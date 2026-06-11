import * as ort from 'onnxruntime-web'
import type { PassportSize } from '@grid-passport-maker/passport-core'

type Point = { x: number; y: number }
type Box = { x: number; y: number; width: number; height: number }

export interface FaceResult {
  box: Box
  score: number
  landmarks: Point[]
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

export interface FaceDetectionEngine {
  load(): Promise<void>
  detect(imageElement: HTMLImageElement): Promise<FaceResult[]>
  estimateHeadPose(landmarks: Point[]): {
    roll: number
    pitch: number
    yaw: number
  }
  isEyeOpen(landmark0: Point, landmark1: Point): number
}

export interface BackgroundRemovalEngine {
  load(): Promise<void>
  remove(imageElement: HTMLImageElement): Promise<BackgroundRemovalResult>
}

export interface EnhancementEngine {
  enhance(
    imageData: ImageData,
    options: EnhancementOptions
  ): ImageData
}

export interface ComplianceChecker {
  check(
    imageElement: HTMLImageElement,
    faceResult: FaceResult
  ): Promise<ComplianceCheck>
}

class MediaPipeFaceDetectionEngine implements FaceDetectionEngine {
  private detector: any = null
  private faceMesh: any = null

  async load(): Promise<void> {
    try {
      const faceDetection = await import(
        '@mediapipe/face_detection'
      )
      const faceMesh = await import('@mediapipe/face_mesh')
      const camera = await import('@mediapipe/camera_utils')

      this.detector = new faceDetection.FaceDetection({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection@0.0.0/${file}`
      })

      this.faceMesh = new faceMesh.FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.0.0/${file}`
      })

      console.log('MediaPipe face detection and mesh models loaded')
    } catch (error) {
      console.error('Failed to load MediaPipe models:', error)
      throw error
    }
  }

  async detect(imageElement: HTMLImageElement): Promise<FaceResult[]> {
    if (!this.detector || !this.faceMesh) {
      throw new Error('Face detection models not loaded')
    }

    return new Promise((resolve, reject) => {
      try {
        this.detector.onResults((results: any[]) => {
          resolve(
            results.map((result: any) => {
              const face = result.detections[0]
              return {
                box: {
                  x: face.boundingBox.xMin,
                  y: face.boundingBox.yMin,
                  width: face.boundingBox.width,
                  height: face.boundingBox.height
                },
                score: face.score[0],
                landmarks: face.keypoints.map((pt: any) => ({ x: pt.x, y: pt.y })),
                time: performance.now()
              }
            })
          )
        })
        this.detector.send({ image: imageElement })
      } catch (error) {
        reject(error)
      }
    })
  }

  estimateHeadPose(landmarks: Point[]): {
    roll: number
    pitch: number
    yaw: number
  } {
    return {
      roll: 0,
      pitch: 0,
      yaw: 0
    }
  }

  isEyeOpen(landmark0: Point, landmark1: Point): number {
    return 0.5
  }
}

class OnnxBackgroundRemovalEngine implements BackgroundRemovalEngine {
  private session: ort.InferenceSession | null = null

  async load(): Promise<void> {
    try {
      this.session = new ort.InferenceSession()
      await this.session.loadModel('/models/rembg.onnx')
      console.log('ONNX background removal model loaded')
    } catch (error) {
      console.error('Failed to load ONNX background removal model:', error)
      throw error
    }
  }

  async remove(imageElement: HTMLImageElement): Promise<BackgroundRemovalResult> {
    if (!this.session) {
      throw new Error('Background removal model not loaded')
    }

    const startTime = performance.now()

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Could not create 2D context')
    }

    canvas.width = imageElement.naturalWidth
    canvas.height = imageElement.naturalHeight
    ctx.drawImage(imageElement, 0, 0)

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

    const tensorData = new Float32Array(canvas.width * canvas.height * 3)
    const inputData = imageData.data

    let index = 0
    for (let i = 0; i < inputData.length; i += 4) {
      if (inputData[i + 3] === 0) continue

      tensorData[index++] = inputData[i] / 255
      tensorData[index++] = inputData[i + 1] / 255
      tensorData[index++] = inputData[i + 2] / 255
    }

    const tensor = new ort.Tensor('float32', tensorData, [1, 3, canvas.height, canvas.width])

    const outputs = await this.session.run({
      input: tensor
    })

    const output = outputs.output.data as Float32Array

    const mask = new ImageData(canvas.width, canvas.height)
    const maskData = mask.data

    for (let i = 0; i < canvas.width * canvas.height; i++) {
      const alpha = Math.round(output[i] * 255)
      maskData[i * 4] = 255
      maskData[i * 4 + 1] = 255
      maskData[i * 4 + 2] = 255
      maskData[i * 4 + 3] = alpha
    }

    const processingTime = performance.now() - startTime

    return { mask, processingTime }
  }
}

class CanvasEnhancementEngine implements EnhancementEngine {
  enhance(imageData: ImageData, options: EnhancementOptions): ImageData {
    const { brightness = 0, contrast = 0, saturation = 0, denoise = false } = options
    const data = new Uint8ClampedArray(imageData.data)

    const brightnessFactor = brightness / 255
    const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast))

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]

      let nr = r + (r * brightnessFactor)
      let ng = g + (g * brightnessFactor)
      let nb = b + (b * brightnessFactor)

      nr = nr * contrastFactor
      ng = ng * contrastFactor
      nb = nb * contrastFactor

      nr = Math.max(0, Math.min(255, nr))
      ng = Math.max(0, Math.min(255, ng))
      nb = Math.max(0, Math.min(255, nb))

      if (denoise) {
        const gray = (0.299 * r + 0.587 * g + 0.114 * b) / 255
        nr = (nr * (1 - gray)) + (gray * 255)
        ng = (ng * (1 - gray)) + (gray * 255)
        nb = (nb * (1 - gray)) + (gray * 255)
      }

      const hsv = this.rgbToHsv(nr, ng, nb)
      hsv.s = Math.min(1, hsv.s * (1 + saturation))

      const rgb = this.hsvToRgb(hsv.h, hsv.s, hsv.v)

      data[i] = rgb.r
      data[i + 1] = rgb.g
      data[i + 2] = rgb.b
    }

    return new ImageData(data, imageData.width, imageData.height)
  }

  private rgbToHsv(r: number, g: number, b: number): {
    h: number
    s: number
    v: number
  } {
    r /= 255
    g /= 255
    b /= 255

    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const diff = max - min

    let h = 0
    if (diff === 0) {
      h = 0
    } else if (max === r) {
      h = ((g - b) / diff) % 6
    } else if (max === g) {
      h = (b - r) / diff + 2
    } else if (max === b) {
      h = (r - g) / diff + 4
    }

    h = Math.round(h * 60)
    if (h < 0) h += 360

    const s = max === 0 ? 0 : diff / max
    const v = max

    return { h, s, v }
  }

  private hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
    h = h / 360
    const i = Math.floor(h * 6)
    const f = h * 6 - i
    const p = v * (1 - s)
    const q = v * (1 - f * s)
    const t = v * (1 - (1 - f) * s)

    switch (i % 6) {
      case 0: return { r: v, g: t, b: p }
      case 1: return { r: q, g: v, b: p }
      case 2: return { r: p, g: v, b: t }
      case 3: return { r: p, g: q, b: v }
      case 4: return { r: t, g: p, b: v }
      case 5: return { r: v, g: p, b: q }
      default: return { r: v, g: v, b: v }
    }
  }
}

class SimpleComplianceChecker implements ComplianceChecker {
  async check(
    imageElement: HTMLImageElement,
    faceResult: FaceResult
  ): Promise<ComplianceCheck> {
    const recommendations: string[] = []

    const faceBox = faceResult.box
    const imageWidth = imageElement.naturalWidth
    const imageHeight = imageElement.naturalHeight
    const faceSizeRatio = (faceBox.width * faceBox.height) / (imageWidth * imageHeight)

    const compliance: ComplianceCheck = {
      faceDetected: faceResult.score > 0.5,
      faceSizeRatio: parseFloat(faceSizeRatio.toFixed(2)),
      eyePosition: 'not_found',
      headTilt: 'not_found',
      backgroundValid: true,
      shadowsDetected: false,
      expression: 'neutral',
      glassesDetected: false,
      recommendations
    }

    if (faceSizeRatio < 0.7) {
      recommendations.push('Face too small, move closer to camera')
    } else if (faceSizeRatio > 0.8) {
      recommendations.push('Face too large, move further from camera')
    } else {
      compliance.eyePosition = 'correct'
    }

    return compliance
  }
}

export function createFaceDetectionEngine(): FaceDetectionEngine {
  return new MediaPipeFaceDetectionEngine()
}

export function createBackgroundRemovalEngine(): BackgroundRemovalEngine {
  return new OnnxBackgroundRemovalEngine()
}

export function createEnhancementEngine(): EnhancementEngine {
  return new CanvasEnhancementEngine()
}

export function createComplianceChecker(): ComplianceChecker {
  return new SimpleComplianceChecker()
}
