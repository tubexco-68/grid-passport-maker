declare module '@mediapipe/face_detection' {
  export class FaceDetection {
    constructor(opts: { locateFile: (file: string) => string })
    onResults(cb: (results: any[]) => void): void
    send(inputs: { image: HTMLImageElement }): void
  }
}

declare module '@mediapipe/face_mesh' {
  export class FaceMesh {
    constructor(opts: { locateFile: (file: string) => string })
  }
}

declare module '@mediapipe/camera_utils' {
  export class Camera {
    constructor(element: HTMLVideoElement, opts: { onFrame: () => void })
    start(): void
  }
}

declare module 'onnxruntime-web' {
  export class InferenceSession {
    loadModel(path: string): Promise<void>
    run(feeds: Record<string, Tensor>): Promise<Record<string, Tensor>>
  }
  export class Tensor {
    constructor(type: string, data: Float32Array, dims: number[])
    data: Float32Array
  }
  export type InferenceSessionFactory = typeof InferenceSession
}
