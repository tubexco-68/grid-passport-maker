import { describe, it, expect } from 'vitest'
import { createComplianceChecker, type FaceResult } from '../index'

function makeFaceResult(overrides: Partial<FaceResult> = {}): FaceResult {
  return {
    box: { x: 180, y: 275, width: 240, height: 250 },
    score: 0.95,
    landmarks: [
      { x: 250, y: 325 },
      { x: 350, y: 325 },
      { x: 300, y: 275 },
      { x: 300, y: 475 },
      { x: 270, y: 400 },
      { x: 330, y: 400 },
    ],
    time: Date.now(),
    ...overrides,
  }
}

function makeImageElement(
  width: number,
  height: number
): HTMLImageElement {
  const img = new Image()
  Object.defineProperty(img, 'naturalWidth', { value: width })
  Object.defineProperty(img, 'naturalHeight', { value: height })
  Object.defineProperty(img, 'width', { value: width })
  Object.defineProperty(img, 'height', { value: height })
  return img
}

describe('ComplianceChecker', () => {
  it('creates checker successfully', () => {
    const checker = createComplianceChecker()
    expect(checker).toBeDefined()
  })

  it('passes a good face', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(600, 800)
    const face = makeFaceResult({ score: 0.95 })
    const result = await checker.check(img, face)
    expect(result.faceDetected).toBe(true)
    expect(result.overallScore).toBeGreaterThanOrEqual(70)
  })

  it('fails when no face detected', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(600, 800)
    const face = makeFaceResult({ score: 0.1 })
    const result = await checker.check(img, face)
    expect(result.faceDetected).toBe(false)
    expect(result.overallPass).toBe(false)
  })

  it('reports face too large', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(300, 400)
    const face = makeFaceResult({
      score: 0.95,
      box: { x: 20, y: 20, width: 260, height: 360 },
    })
    const result = await checker.check(img, face)
    expect(result.faceSizeRatio).toBeGreaterThan(0.35)
    expect(result.recommendations.some((r) => r.toLowerCase().includes('further'))).toBe(true)
  })

  it('reports face too small', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(1200, 1600)
    const face = makeFaceResult({
      score: 0.95,
      box: { x: 500, y: 600, width: 100, height: 120 },
    })
    const result = await checker.check(img, face)
    expect(result.faceSizeRatio).toBeLessThan(0.08)
    expect(result.recommendations.some((r) => r.toLowerCase().includes('closer'))).toBe(true)
  })

  it('has recommendations array', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(600, 800)
    const face = makeFaceResult({ score: 0.95 })
    const result = await checker.check(img, face)
    expect(Array.isArray(result.recommendations)).toBe(true)
    expect(result.recommendations.length).toBeGreaterThan(0)
    expect(result.recommendations[0]).toContain('Score:')
  })

  it('includes details for each check', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(600, 800)
    const face = makeFaceResult({ score: 0.95 })
    const result = await checker.check(img, face)
    expect(Array.isArray(result.details)).toBe(true)
    expect(result.details.length).toBeGreaterThanOrEqual(4)
    for (const detail of result.details) {
      expect(detail).toHaveProperty('passed')
      expect(detail).toHaveProperty('message')
      expect(detail).toHaveProperty('severity')
    }
  })

  it('sets overall score between 0-100', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(600, 800)
    const face = makeFaceResult({ score: 0.95 })
    const result = await checker.check(img, face)
    expect(result.overallScore).toBeGreaterThanOrEqual(0)
    expect(result.overallScore).toBeLessThanOrEqual(100)
  })

  it('detects too_high eye position', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(600, 800)
    const face = makeFaceResult({
      score: 0.95,
      box: { x: 200, y: 50, width: 200, height: 250 },
    })
    const result = await checker.check(img, face)
    expect(result.eyePosition).toBe('too_high')
  })

  it('detects too_low eye position', async () => {
    const checker = createComplianceChecker()
    const img = makeImageElement(600, 800)
    const face = makeFaceResult({
      score: 0.95,
      box: { x: 200, y: 500, width: 200, height: 250 },
    })
    const result = await checker.check(img, face)
    expect(result.eyePosition).toBe('too_low')
  })
})
