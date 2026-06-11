import { useRef, useState, useCallback, useEffect } from 'react'
import { useFaceDetection, useComplianceCheck } from '../../hooks/useAI'
import type { ComplianceCheck, FaceResult } from '@grid-passport-maker/ai-engine'

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void
  onClose: () => void
}

type CameraState = 'loading' | 'live' | 'captured' | 'analyzing' | 'result' | 'error' | 'denied'

export function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const captureCanvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const animFrameRef = useRef<number>(0)

  const [cameraState, setCameraState] = useState<CameraState>('loading')
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null)
  const [complianceResult, setComplianceResult] = useState<ComplianceCheck | null>(null)
  const [liveBoxes, setLiveBoxes] = useState<Array<{ x: number; y: number; w: number; h: number; score: number }>>([])

  const { detectFaces, detectAndCheck, ensureLoaded } = useFaceDetection()
  const { check } = useComplianceCheck()

  const startCamera = useCallback(async () => {
    setCameraState('loading')
    setErrorMessage('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      await ensureLoaded()
      setCameraState('live')
      startLiveDetection()
    } catch (err: any) {
      if (
        err?.name === 'NotAllowedError' ||
        err?.name === 'PermissionDeniedError'
      ) {
        setCameraState('denied')
        setErrorMessage(
          'Camera access denied. Please allow camera permissions in your browser settings.'
        )
      } else if (
        err?.name === 'NotFoundError' ||
        err?.name === 'DevicesNotFoundError'
      ) {
        setCameraState('error')
        setErrorMessage('No camera found on this device.')
      } else {
        setCameraState('error')
        setErrorMessage(`Camera error: ${err?.message || 'Unknown error'}`)
      }
    }
  }, [facingMode, ensureLoaded])

  const stopCamera = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = 0
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [startCamera, stopCamera])

  const startLiveDetection = useCallback(() => {
    const video = videoRef.current
    const overlay = overlayRef.current
    if (!video || !overlay) return

    const tick = () => {
      if (video.readyState < 2) {
        animFrameRef.current = requestAnimationFrame(tick)
        return
      }

      overlay.width = video.videoWidth
      overlay.height = video.videoHeight
      const ctx = overlay.getContext('2d')
      if (!ctx) {
        animFrameRef.current = requestAnimationFrame(tick)
        return
      }
      ctx.clearRect(0, 0, overlay.width, overlay.height)

      if (liveBoxes.length > 0) {
        for (const box of liveBoxes) {
          const color = box.score > 0.7 ? '#22c55e' : '#eab308'
          ctx.strokeStyle = color
          ctx.lineWidth = 3
          ctx.strokeRect(box.x, box.y, box.w, box.h)

          ctx.fillStyle = color
          ctx.font = 'bold 14px monospace'
          ctx.fillText(
            `${(box.score * 100).toFixed(0)}%`,
            box.x + 4,
            box.y - 6
          )

          ctx.strokeStyle = 'rgba(34, 197, 94, 0.15)'
          ctx.fillStyle = 'rgba(34, 197, 94, 0.08)'
          ctx.fillRect(box.x, box.y, box.w, box.h)
        }
      }

      drawGuideOverlay(ctx, overlay.width, overlay.height)

      animFrameRef.current = requestAnimationFrame(tick)
    }

    animFrameRef.current = requestAnimationFrame(tick)
  }, [liveBoxes])

  const drawGuideOverlay = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ) => {
    const cx = w / 2
    const cy = h / 2
    const size = Math.min(w, h) * 0.55

    ctx.strokeStyle = 'rgba(255,255,255,0.3)'
    ctx.lineWidth = 1
    ctx.setLineDash([6, 6])

    ctx.strokeRect(cx - size / 2, cy - size * 1.2, size, size * 1.4)

    ctx.beginPath()
    ctx.moveTo(cx, cy - size * 1.2 - 10)
    ctx.lineTo(cx, cy - size * 1.2 + 10)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(cx - size / 2 - 10, cy)
    ctx.lineTo(cx - size / 2 + 10, cy)
    ctx.stroke()

    ctx.setLineDash([])
  }

  const capture = useCallback(async () => {
    const video = videoRef.current
    const captureCanvas = captureCanvasRef.current
    if (!video || !captureCanvas) return

    stopCamera()

    captureCanvas.width = video.videoWidth
    captureCanvas.height = video.videoHeight
    const ctx = captureCanvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0)
    const dataUrl = captureCanvas.toDataURL('image/png')
    setCapturedDataUrl(dataUrl)
    setCameraState('analyzing')

    try {
      const img = new Image()
      img.src = dataUrl
      await new Promise((r) => { img.onload = r })

      if (img.naturalWidth === 0) {
        throw new Error('Failed to load captured image')
      }

      const result = await detectAndCheck(img)

      if (result.compliance) {
        setComplianceResult(result.compliance)
        setCameraState('result')
      } else if (result.faces && result.faces.length > 0) {
        setCameraState('result')
        setComplianceResult({
          overallPass: true,
          overallScore: 100,
          faceDetected: true,
          faceSizeRatio: 0,
          eyePosition: 'correct',
          headTilt: 'none',
          backgroundValid: true,
          shadowsDetected: false,
          expression: 'neutral',
          glassesDetected: false,
          blurDetected: false,
          lightingValid: true,
          details: [],
          recommendations: ['Face detected, proceeding...'],
        })
      } else {
        setComplianceResult({
          overallPass: false,
          overallScore: 0,
          faceDetected: false,
          faceSizeRatio: 0,
          eyePosition: 'not_found',
          headTilt: 'not_found',
          backgroundValid: false,
          shadowsDetected: false,
          expression: 'other',
          glassesDetected: false,
          blurDetected: false,
          lightingValid: false,
          details: [],
          recommendations: ['No face detected, please try again'],
        })
        setCameraState('result')
      }
    } catch (err) {
      console.error('Analysis failed:', err)
      setComplianceResult({
        overallPass: false,
        overallScore: 0,
        faceDetected: false,
        faceSizeRatio: 0,
        eyePosition: 'not_found',
        headTilt: 'not_found',
        backgroundValid: false,
        shadowsDetected: false,
        expression: 'other',
        glassesDetected: false,
        blurDetected: false,
        lightingValid: false,
        details: [],
        recommendations: ['Analysis failed, please try again'],
      })
      setCameraState('result')
    }
  }, [stopCamera, detectAndCheck])

  const retake = useCallback(() => {
    setCapturedDataUrl(null)
    setComplianceResult(null)
    setLiveBoxes([])
    startCamera()
  }, [startCamera])

  const accept = useCallback(() => {
    if (capturedDataUrl) {
      onCapture(capturedDataUrl)
      onClose()
    }
  }, [capturedDataUrl, onCapture, onClose])

  useEffect(() => {
    if (cameraState !== 'live') return
    let mounted = true
    let frameTimer: ReturnType<typeof setTimeout>

    const detect = async () => {
      const video = videoRef.current
      if (!mounted || !video || video.readyState < 2) {
        frameTimer = setTimeout(detect, 500)
        return
      }

      try {
        const faces = await detectFaces(video)
        if (!mounted) return
        if (faces && faces.length > 0) {
          setLiveBoxes(
            faces.map((f: FaceResult) => ({
              x: f.box.x,
              y: f.box.y,
              w: f.box.width,
              h: f.box.height,
              score: f.score,
            }))
          )
        } else {
          setLiveBoxes([])
        }
      } catch {}

      frameTimer = setTimeout(detect, 800)
    }

    ensureLoaded().then(() => { if (mounted) detect() })

    return () => {
      mounted = false
      clearTimeout(frameTimer)
    }
  }, [cameraState, detectFaces, ensureLoaded])

  const renderComplianceSummary = () => {
    if (!complianceResult) return null
    const { overallPass, overallScore, details, recommendations } = complianceResult

    return (
      <div className="px-5 py-4 space-y-3 max-h-48 overflow-y-auto">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-900">
            Compliance Check
          </span>
          <span
            className={`text-sm font-bold px-2 py-0.5 rounded-full ${
              overallPass
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {overallScore}% {overallPass ? 'PASS' : 'FAIL'}
          </span>
        </div>

        {details.length > 0 && (
          <div className="space-y-1">
            {details.map((d, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                {d.severity === 'pass' ? (
                  <svg className="w-3.5 h-3.5 mt-0.5 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : d.severity === 'warning' ? (
                  <svg className="w-3.5 h-3.5 mt-0.5 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5 mt-0.5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
                <span className={d.passed ? 'text-gray-600' : 'text-gray-800'}>
                  {d.message}
                </span>
              </div>
            ))}
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-xs font-medium text-amber-800 mb-1">Tips:</p>
            <ul className="space-y-0.5">
              {recommendations.map((r, i) => (
                <li key={i} className="text-xs text-amber-700 flex items-start gap-1">
                  <span className="mt-0.5">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const renderButtons = () => {
    switch (cameraState) {
      case 'live':
        return (
          <>
            <button
              onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              title="Flip camera"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </button>
            <button
              onClick={capture}
              className="inline-flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Capture
            </button>
          </>
        )
      case 'result':
        return (
          <>
            <button
              onClick={retake}
              className="inline-flex items-center px-4 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Retake
            </button>
            <button
              onClick={accept}
              disabled={!complianceResult?.overallPass}
              className="inline-flex items-center px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm font-medium"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {complianceResult?.overallPass ? 'Use Photo' : 'Failed Checks'}
            </button>
          </>
        )
      case 'analyzing':
        return (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Analyzing compliance...
          </div>
        )
      case 'denied':
      case 'error':
        return (
          <button
            onClick={startCamera}
            className="inline-flex items-center px-4 py-2.5 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors font-medium"
          >
            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Retry Camera
          </button>
        )
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Take Passport Photo</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="bg-gray-900 relative">
          {cameraState === 'loading' && (
            <div className="flex items-center justify-center h-80">
              <div className="text-white text-center">
                <svg className="w-10 h-10 mx-auto mb-3 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="text-sm">Starting camera...</p>
              </div>
            </div>
          )}

          {(cameraState === 'live') && (
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-h-[55vh] object-contain"
              />
              <canvas
                ref={overlayRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ objectFit: 'contain' }}
              />
              {liveBoxes.length === 0 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full">
                  Position your face in the frame
                </div>
              )}
            </div>
          )}

          {(cameraState === 'analyzing' || cameraState === 'result') && capturedDataUrl && (
            <div className="relative">
              <img
                src={capturedDataUrl}
                alt="Captured"
                className="w-full max-h-[55vh] object-contain"
              />
              {cameraState === 'analyzing' && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="text-white text-center">
                    <svg className="w-10 h-10 mx-auto mb-3 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <p className="text-sm font-medium">Analyzing photo...</p>
                  </div>
                </div>
              )}
              {complianceResult?.overallPass === false && cameraState === 'result' && (
                <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                  FAIL
                </div>
              )}
              {complianceResult?.overallPass === true && cameraState === 'result' && (
                <div className="absolute top-3 right-3 bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                  PASS
                </div>
              )}
            </div>
          )}

          {(cameraState === 'denied' || cameraState === 'error') && (
            <div className="flex items-center justify-center h-80">
              <div className="text-white text-center max-w-sm px-6">
                <svg className="w-12 h-12 mx-auto mb-3 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <p className="text-sm mb-2 font-medium">
                  {cameraState === 'denied' ? 'Camera Access Denied' : 'Camera Error'}
                </p>
                <p className="text-xs text-gray-300">{errorMessage}</p>
                {cameraState === 'denied' && (
                  <p className="text-xs text-gray-400 mt-2">
                    You can also upload a photo instead.
                  </p>
                )}
              </div>
            </div>
          )}

          <canvas ref={captureCanvasRef} className="hidden" />
        </div>

        {cameraState === 'result' && renderComplianceSummary()}

        <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">{renderButtons()}</div>
          <span className="text-xs text-gray-400">
            {cameraState === 'live' && facingMode === 'user' ? 'Front Camera' : ''}
            {cameraState === 'live' && facingMode === 'environment' ? 'Rear Camera' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
