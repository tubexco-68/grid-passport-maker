import { vi } from 'vitest'

vi.mock('onnxruntime-web', () => ({
  InferenceSession: class {
    loadModel() { return Promise.resolve() }
    run() { return Promise.resolve({ output: { data: new Float32Array() } }) }
  },
  Tensor: class {
    constructor() {}
    data: Float32Array = new Float32Array()
  },
}))
