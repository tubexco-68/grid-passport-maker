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

const FACE_DETECTION_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite'
const FACE_LANDMARKER_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task'
const WASM_BASE =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'

const REMBG_MODEL_URL =
  'https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx'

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

export interface ComplianceDetail {
  passed: boolean
  message: string
  severity: 'error' | 'warning' | 'pass'
}

export interface ComplianceCheck {
  overallPass: boolean
  overallScore: number
  faceDetected: boolean
  faceSizeRatio: number
  eyePosition: 'correct' | 'too_high' | 'too_low' | 'not_found'
  headTilt: 'none' | 'slight' | 'excessive' | 'not_found'
  backgroundValid: boolean
  shadowsDetected: boolean
  expression: 'neutral' | 'smile' | 'other'
  glassesDetected: boolean
  blurDetected: boolean
  lightingValid: boolean
  details: ComplianceDetail[]
  recommendations: string[]
}

export interface FaceDetectionEngine {
  load(): Promise<void>
  detect(imageElement: HTMLImageElement | HTMLVideoElement): Promise<FaceResult[]>
  estimateHeadPose(landmarks: Point[]): { roll: number; pitch: number; yaw: number }
  isEyeOpen(landmark0: Point, landmark1: Point): number
}

export interface BackgroundRemovalEngine {
  load(): Promise<void>
  remove(imageElement: HTMLImageElement): Promise<BackgroundRemovalResult>
}

export interface EnhancementEngine {
  enhance(imageData: ImageData, options: EnhancementOptions): ImageData
}

export interface ComplianceChecker {
  check(imageElement: HTMLImageElement, faceResult: FaceResult): Promise<ComplianceCheck>
}

const MEDIAPIPE_LANDMARK_COUNT = 478

const LEFT_EYE_INDICES = [33, 160, 158, 133, 153, 144]
const RIGHT_EYE_INDICES = [362, 385, 387, 263, 373, 380]

function eyeAspectRatio(landmarks: Point[], indices: number[]): number {
  if (landmarks.length < Math.max(...indices) + 1) return 0
  const p = indices.map(i => landmarks[i])
  const d1 = Math.hypot(p[1].x - p[5].x, p[1].y - p[5].y)
  const d2 = Math.hypot(p[2].x - p[4].x, p[2].y - p[4].y)
  const d3 = Math.hypot(p[0].x - p[3].x, p[0].y - p[3].y)
  return d3 === 0 ? 0 : (d1 + d2) / (2 * d3)
}

class MediaPipeFaceDetectionEngine implements FaceDetectionEngine {
  private detector: any = null
  private landmarker: any = null
  private loaded = false
  private lastLandmarks: Point[] = []

  async load(): Promise<void> {
    if (this.loaded) return
    try {
      const { FaceDetector, FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')

      const vision = await FilesetResolver.forVisionTasks(WASM_BASE)

      this.detector = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_DETECTION_MODEL,
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.5,
      })

      this.landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL,
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        minFaceDetectionConfidence: 0.5,
      })

      this.loaded = true
      console.log('MediaPipe face detection and landmark models loaded')
    } catch (error) {
      console.error('Failed to load MediaPipe models:', error)
      throw error
    }
  }

  async detect(
    imageElement: HTMLImageElement | HTMLVideoElement
  ): Promise<FaceResult[]> {
    if (!this.detector) {
      throw new Error('Face detection model not loaded')
    }

    try {
      const result = this.detector.detect(imageElement)
      if (!result || !result.detections || result.detections.length === 0) {
        return []
      }

      let landmarkResults: any = null
      if (this.landmarker) {
        try {
          landmarkResults = this.landmarker.detect(imageElement)
        } catch {}
      }

      return result.detections.map((detection: any, i: number) => {
        const box = detection.boundingBox || { originX: 0, originY: 0, width: 0, height: 0 }
        const category = detection.categories?.[0] || { score: 0 }
        const keypoints = detection.keypoints || []
        const lmPoints = keypoints.map((pt: any) => ({ x: pt.x, y: pt.y }))

        if (landmarkResults?.faceLandmarks?.[i]) {
          for (const lm of landmarkResults.faceLandmarks[i]) {
            lmPoints.push({ x: lm.x, y: lm.y })
          }
        }

        this.lastLandmarks = lmPoints

        return {
          box: {
            x: box.originX,
            y: box.originY,
            width: box.width,
            height: box.height,
          },
          score: category.score,
          landmarks: lmPoints,
          time: performance.now(),
        }
      })
    } catch (error) {
      console.error('Face detection failed:', error)
      return []
    }
  }

  estimateHeadPose(landmarks: Point[]): { roll: number; pitch: number; yaw: number } {
    if (landmarks.length < 33) return { roll: 0, pitch: 0, yaw: 0 }

    const noseTip = landmarks[1]
    const leftEyeOuter = landmarks[33]
    const rightEyeOuter = landmarks[263]

    const eyeCenterX = (leftEyeOuter.x + rightEyeOuter.x) / 2
    const eyeCenterY = (leftEyeOuter.y + rightEyeOuter.y) / 2
    const faceWidth = Math.hypot(rightEyeOuter.x - leftEyeOuter.x, rightEyeOuter.y - leftEyeOuter.y)

    const noseOffsetX = (noseTip.x - eyeCenterX) / (faceWidth || 1)
    const yaw = Math.max(-30, Math.min(30, noseOffsetX * -50))

    const roll = Math.atan2(rightEyeOuter.y - leftEyeOuter.y, rightEyeOuter.x - leftEyeOuter.x) * (180 / Math.PI)

    const noseYOffset = (noseTip.y - eyeCenterY) / (faceWidth || 1)
    const pitch = Math.max(-20, Math.min(20, noseYOffset * 30))

    return {
      roll: Math.round(roll * 10) / 10,
      pitch: Math.round(pitch * 10) / 10,
      yaw: Math.round(yaw * 10) / 10,
    }
  }

  isEyeOpen(landmark0: Point, landmark1: Point): number {
    if (this.lastLandmarks.length >= MEDIAPIPE_LANDMARK_COUNT) {
      const leftEAR = eyeAspectRatio(this.lastLandmarks, LEFT_EYE_INDICES)
      const rightEAR = eyeAspectRatio(this.lastLandmarks, RIGHT_EYE_INDICES)
      const avgEAR = (leftEAR + rightEAR) / 2
      return Math.min(1, Math.max(0, avgEAR * 3))
    }
    if (this.lastLandmarks.length >= Math.max(...RIGHT_EYE_INDICES) + 1) {
      const rightEAR = eyeAspectRatio(this.lastLandmarks, RIGHT_EYE_INDICES)
      return Math.min(1, Math.max(0, rightEAR * 3))
    }
    const dist = Math.hypot(landmark0.x - landmark1.x, landmark0.y - landmark1.y)
    return Math.min(1, Math.max(0, dist * 3))
  }
}

class OnnxBackgroundRemovalEngine implements BackgroundRemovalEngine {
  private session: ort.InferenceSession | null = null
  private modelUrl: string

  constructor(modelUrl?: string) {
    this.modelUrl = modelUrl || REMBG_MODEL_URL
  }

  async load(): Promise<void> {
    try {
      this.session = new ort.InferenceSession()
      await this.session.loadModel(this.modelUrl)
      console.log('ONNX background removal model loaded from', this.modelUrl)
    } catch (error) {
      console.error('Failed to load ONNX background removal model:', error)
      throw error
    }
  }

  async remove(
    imageElement: HTMLImageElement
  ): Promise<BackgroundRemovalResult> {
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

    const tensor = new ort.Tensor('float32', tensorData, [
      1,
      3,
      canvas.height,
      canvas.width,
    ])

    const outputs = await this.session.run({ input: tensor })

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
    const {
      brightness = 0,
      contrast = 0,
      saturation = 0,
      denoise = false,
    } = options
    const data = new Uint8ClampedArray(imageData.data)

    const brightnessFactor = brightness / 255
    const contrastFactor =
      (259 * (contrast + 255)) / (255 * (259 - contrast))

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]

      let nr = r + r * brightnessFactor
      let ng = g + g * brightnessFactor
      let nb = b + b * brightnessFactor

      nr = nr * contrastFactor
      ng = ng * contrastFactor
      nb = nb * contrastFactor

      nr = Math.max(0, Math.min(255, nr))
      ng = Math.max(0, Math.min(255, ng))
      nb = Math.max(0, Math.min(255, nb))

      if (denoise) {
        const gray = (0.299 * r + 0.587 * g + 0.114 * b) / 255
        nr = nr * (1 - gray) + gray * 255
        ng = ng * (1 - gray) + gray * 255
        nb = nb * (1 - gray) + gray * 255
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

  private rgbToHsv(
    r: number,
    g: number,
    b: number
  ): { h: number; s: number; v: number } {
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

  private hsvToRgb(
    h: number,
    s: number,
    v: number
  ): { r: number; g: number; b: number } {
    h = h / 360
    const i = Math.floor(h * 6)
    const f = h * 6 - i
    const p = v * (1 - s)
    const q = v * (1 - f * s)
    const t = v * (1 - (1 - f) * s)

    switch (i % 6) {
      case 0:
        return { r: v, g: t, b: p }
      case 1:
        return { r: q, g: v, b: p }
      case 2:
        return { r: p, g: v, b: t }
      case 3:
        return { r: p, g: q, b: v }
      case 4:
        return { r: t, g: p, b: v }
      case 5:
        return { r: v, g: p, b: q }
      default:
        return { r: v, g: v, b: v }
    }
  }
}

function detectBlur(imageData: ImageData): number {
  const w = imageData.width
  const h = imageData.height
  const data = imageData.data

  const gray = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const off = i * 4
    gray[i] = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2]
  }

  let sum = 0
  let count = 0
  const kernel = [0, 1, 0, 1, -4, 1, 0, 1, 0]
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x
      let laplacian = 0
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const kidx = (ky + 1) * 3 + (kx + 1)
          laplacian += gray[(y + ky) * w + (x + kx)] * kernel[kidx]
        }
      }
      sum += laplacian * laplacian
      count++
    }
  }

  return count > 0 ? Math.sqrt(sum / count) : 0
}

function checkLighting(imageData: ImageData): {
  lightingValid: boolean
  shadowsDetected: boolean
} {
  const w = imageData.width
  const h = imageData.height
  const data = imageData.data

  const topHalf: number[] = []
  const bottomHalf: number[] = []
  const midY = Math.floor(h / 2)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const off = (y * w + x) * 4
      const brightness = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2]
      if (y < midY) {
        topHalf.push(brightness)
      } else {
        bottomHalf.push(brightness)
      }
    }
  }

  const topAvg = topHalf.reduce((a, b) => a + b, 0) / topHalf.length
  const bottomAvg = bottomHalf.reduce((a, b) => a + b, 0) / bottomHalf.length
  const diff = Math.abs(topAvg - bottomAvg)

  const allBrightness: number[] = []
  for (let y = 0; y < h; y += 4) {
    for (let x = 0; x < w; x += 4) {
      const off = (y * w + x) * 4
      allBrightness.push(
        0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2]
      )
    }
  }

  allBrightness.sort((a, b) => a - b)
  const p10 = allBrightness[Math.floor(allBrightness.length * 0.1)]
  const p90 = allBrightness[Math.floor(allBrightness.length * 0.9)]
  const contrastRange = p90 - p10
  const shadowsDetected = contrastRange > 120 && diff > 40

  return {
    lightingValid: contrastRange < 140 && diff < 50,
    shadowsDetected,
  }
}

function checkEyePosition(
  faceBox: Box,
  imageWidth: number,
  imageHeight: number
): { eyePosition: ComplianceCheck['eyePosition']; faceSizeRatio: number } {
  const faceCenterY = faceBox.y + faceBox.height / 2
  const imageCenterY = imageHeight / 2
  const relPos = (faceCenterY - imageCenterY) / imageHeight
  const faceSizeRatio =
    (faceBox.width * faceBox.height) / (imageWidth * imageHeight)

  let eyePosition: ComplianceCheck['eyePosition'] = 'not_found'
  if (Math.abs(relPos) < 0.05) {
    eyePosition = 'correct'
  } else if (relPos < 0) {
    eyePosition = 'too_high'
  } else {
    eyePosition = 'too_low'
  }

  return { eyePosition, faceSizeRatio }
}

function checkHeadTilt(faceBox: Box): ComplianceCheck['headTilt'] {
  const aspect = faceBox.width / faceBox.height
  if (aspect > 0.95 && aspect < 1.05) return 'none'
  if (aspect > 0.8 && aspect < 1.2) return 'slight'
  return 'excessive'
}

function analyzeBackground(
  imageData: ImageData,
  faceBox: Box,
  imageWidth: number,
  imageHeight: number
): { backgroundValid: boolean; glassesDetected: boolean } {
  const data = imageData.data
  const margin = 20
  const left = Math.max(0, Math.floor(faceBox.x - margin))
  const top = Math.max(0, Math.floor(faceBox.y - margin))
  const right = Math.min(imageWidth - 1, Math.floor(faceBox.x + faceBox.width + margin))
  const bottom = Math.min(imageHeight - 1, Math.floor(faceBox.y + faceBox.height + margin))

  let faceR = 0, faceG = 0, faceB = 0, facePixels = 0
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const off = (y * imageWidth + x) * 4
      faceR += data[off]
      faceG += data[off + 1]
      faceB += data[off + 2]
      facePixels++
    }
  }
  faceR /= facePixels
  faceG /= facePixels
  faceB /= facePixels

  let bgR = 0, bgG = 0, bgB = 0, bgPixels = 0
  const corners = [
    { x: 0, y: 0 },
    { x: Math.floor(imageWidth * 0.1), y: 0 },
    { x: 0, y: Math.floor(imageHeight * 0.1) },
    { x: imageWidth - 1, y: 0 },
    { x: imageWidth - 1, y: Math.floor(imageHeight * 0.1) },
    { x: 0, y: imageHeight - 1 },
    { x: Math.floor(imageWidth * 0.1), y: imageHeight - 1 },
    { x: imageWidth - 1, y: imageHeight - 1 },
    { x: imageWidth - 1, y: imageHeight - 1 - Math.floor(imageHeight * 0.1) },
  ]

  for (const c of corners) {
    if (c.x >= left && c.x <= right && c.y >= top && c.y <= bottom) continue
    const off = (c.y * imageWidth + c.x) * 4
    bgR += data[off]
    bgG += data[off + 1]
    bgB += data[off + 2]
    bgPixels++
  }

  if (bgPixels > 0) {
    bgR /= bgPixels
    bgG /= bgPixels
    bgB /= bgPixels
  }

  const colorDiff = Math.sqrt(
    (faceR - bgR) ** 2 + (faceG - bgG) ** 2 + (faceB - bgB) ** 2
  )
  const backgroundValid = colorDiff > 30

  const grayFace = 0.299 * faceR + 0.587 * faceG + 0.114 * faceB
  const grayBg = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB
  const glassesDetected = Math.abs(grayFace - grayBg) < 15 && colorDiff < 50

  return { backgroundValid, glassesDetected }
}

function detectExpression(landmarks: Point[]): ComplianceCheck['expression'] {
  if (landmarks.length < 4) return 'other'

  const mouthLeft = landmarks[landmarks.length > 4 ? 4 : 0]
  const mouthRight = landmarks[landmarks.length > 4 ? 5 : 1]
  const mouthWidth = Math.abs(mouthRight.x - mouthLeft.x)

  const nose = landmarks[0]
  const chin = landmarks[landmarks.length > 2 ? 2 : landmarks.length - 1]
  const faceHeight = Math.abs(chin.y - nose.y)

  const smileRatio = mouthWidth / faceHeight
  if (smileRatio > 0.5) return 'smile'
  if (smileRatio > 0.3) return 'neutral'
  return 'other'
}

class RealComplianceChecker implements ComplianceChecker {
  async check(
    imageElement: HTMLImageElement,
    faceResult: FaceResult
  ): Promise<ComplianceCheck> {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    canvas.width = imageElement.naturalWidth || imageElement.width
    canvas.height = imageElement.naturalHeight || imageElement.height
    ctx?.drawImage(imageElement, 0, 0)
    const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height)

    const recommendations: string[] = []
    const details: ComplianceDetail[] = []
    const faceBox = faceResult.box
    const imageWidth = canvas.width
    const imageHeight = canvas.height
    const faceDetected = faceResult.score > 0.5

    details.push({
      passed: faceDetected,
      message: faceDetected ? 'Face detected' : 'No face detected',
      severity: faceDetected ? 'pass' : 'error',
    })
    if (!faceDetected) {
      recommendations.push('Position your face in the frame')
    }

    const { eyePosition, faceSizeRatio } = checkEyePosition(
      faceBox,
      imageWidth,
      imageHeight
    )

    const faceSizePass =
      faceSizeRatio > 0.08 && faceSizeRatio < 0.35
    details.push({
      passed: faceSizePass,
      message: faceSizePass
        ? 'Face size is appropriate'
        : faceSizeRatio > 0.35
        ? 'Face too large, move further from camera'
        : 'Face too small, move closer to camera',
      severity: faceSizePass ? 'pass' : 'error',
    })
    if (!faceSizePass) {
      recommendations.push(
        faceSizeRatio > 0.35
          ? 'Move further from the camera'
          : 'Move closer to the camera'
      )
    }

    const eyePass = eyePosition === 'correct'
    details.push({
      passed: eyePass,
      message: eyePass
        ? 'Eye position is correct'
        : eyePosition === 'too_high'
        ? 'Face too high in frame'
        : 'Face too low in frame',
      severity: eyePass ? 'pass' : 'warning',
    })
    if (!eyePass) {
      recommendations.push(
        eyePosition === 'too_high'
          ? 'Move your face down'
          : 'Move your face up'
      )
    }

    const headTilt = checkHeadTilt(faceBox)
    const tiltPass = headTilt === 'none' || headTilt === 'slight'
    details.push({
      passed: tiltPass,
      message: tiltPass
        ? 'Head position is good'
        : 'Head is tilted excessively, face forward',
      severity: tiltPass ? 'pass' : 'error',
    })
    if (!tiltPass) {
      recommendations.push('Keep your head straight, facing forward')
    }

    let blurDetected = false
    let lightingValid = true
    let shadowsDetected = false
    let backgroundValid = true
    let glassesDetected = false
    let expression: ComplianceCheck['expression'] = 'neutral'

    if (imageData) {
      const blurScore = detectBlur(imageData)
      blurDetected = blurScore < 15
      details.push({
        passed: !blurDetected,
        message: blurDetected
          ? 'Image is blurry, hold still'
          : 'Image is sharp',
        severity: blurDetected ? 'error' : 'pass',
      })
      if (blurDetected) {
        recommendations.push('Hold the camera steady')
      }

      const lighting = checkLighting(imageData)
      lightingValid = lighting.lightingValid
      shadowsDetected = lighting.shadowsDetected
      details.push({
        passed: lightingValid,
        message: lightingValid
          ? 'Lighting is even'
          : 'Uneven lighting detected, find better lighting',
        severity: lightingValid ? 'pass' : 'warning',
      })
      if (shadowsDetected) {
        details.push({
          passed: false,
          message: 'Harsh shadows detected, adjust lighting',
          severity: 'warning',
        })
        recommendations.push('Avoid harsh shadows on your face')
      }

      const bg = analyzeBackground(imageData, faceBox, imageWidth, imageHeight)
      backgroundValid = bg.backgroundValid
      glassesDetected = bg.glassesDetected
      details.push({
        passed: backgroundValid,
        message: backgroundValid
          ? 'Good background contrast'
          : 'Background blends with face, use plain contrasting background',
        severity: backgroundValid ? 'pass' : 'warning',
      })
      if (!backgroundValid) {
        recommendations.push('Use a plain light or dark background')
      }

      if (glassesDetected) {
        details.push({
          passed: false,
          message: 'Glasses detected, remove if possible',
          severity: 'warning',
        })
        recommendations.push('Remove glasses if possible')
      }

      expression = detectExpression(faceResult.landmarks)
      const exprPass =
        expression === 'neutral' || expression === 'smile'
      details.push({
        passed: exprPass,
        message: exprPass
          ? 'Expression is appropriate'
          : 'Use a neutral expression',
        severity: exprPass ? 'pass' : 'warning',
      })
      if (!exprPass) {
        recommendations.push('Use a neutral facial expression')
      }
    }

    const passedChecks = details.filter((d) => d.passed).length
    const totalChecks = details.length
    const overallScore = Math.round((passedChecks / totalChecks) * 100)
    const overallPass = faceDetected && overallScore >= 70

    if (!overallPass) {
      recommendations.unshift(
        `Score: ${overallScore}% — needs improvement`
      )
    } else {
      recommendations.unshift(`Score: ${overallScore}% — photo looks good!`)
    }

    return {
      overallPass,
      overallScore,
      faceDetected,
      faceSizeRatio: parseFloat(faceSizeRatio.toFixed(2)),
      eyePosition,
      headTilt,
      backgroundValid,
      shadowsDetected,
      expression,
      glassesDetected,
      blurDetected,
      lightingValid,
      details,
      recommendations,
    }
  }
}

export function createFaceDetectionEngine(): FaceDetectionEngine {
  return new MediaPipeFaceDetectionEngine()
}

export function createBackgroundRemovalEngine(modelUrl?: string): BackgroundRemovalEngine {
  return new OnnxBackgroundRemovalEngine(modelUrl)
}

export function createEnhancementEngine(): EnhancementEngine {
  return new CanvasEnhancementEngine()
}

export function createComplianceChecker(): ComplianceChecker {
  return new RealComplianceChecker()
}
