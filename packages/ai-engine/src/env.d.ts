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
