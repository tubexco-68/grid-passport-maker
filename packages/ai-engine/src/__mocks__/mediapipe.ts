export class FaceDetector {
  static createFromOptions = (..._args: any[]) => Promise.resolve(new FaceDetector())
  static createFromModelBuffer = (..._args: any[]) => Promise.resolve(new FaceDetector())
  static createFromModelPath = (..._args: any[]) => Promise.resolve(new FaceDetector())
  detect = () => ({ detections: [] })
  setOptions = () => Promise.resolve()
}

export class FaceLandmarker {
  static createFromOptions = (..._args: any[]) => Promise.resolve(new FaceLandmarker())
  static createFromModelBuffer = (..._args: any[]) => Promise.resolve(new FaceLandmarker())
  static createFromModelPath = (..._args: any[]) => Promise.resolve(new FaceLandmarker())
  detect = () => ({ faceLandmarks: [] })
  setOptions = () => Promise.resolve()
}

export class FilesetResolver {
  static forVisionTasks = () => Promise.resolve({ wasmLoaderPath: '', wasmBinaryPath: '' })
  static forAudioTasks = () => Promise.resolve({ wasmLoaderPath: '', wasmBinaryPath: '' })
  static forTextTasks = () => Promise.resolve({ wasmLoaderPath: '', wasmBinaryPath: '' })
  static forGenAiTasks = () => Promise.resolve({ wasmLoaderPath: '', wasmBinaryPath: '' })
}
