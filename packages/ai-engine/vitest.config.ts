import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  resolve: {
    alias: {
      '@mediapipe/face_detection': path.resolve(__dirname, 'src/__mocks__/mediapipe.ts'),
      '@mediapipe/face_mesh': path.resolve(__dirname, 'src/__mocks__/mediapipe.ts'),
      '@mediapipe/camera_utils': path.resolve(__dirname, 'src/__mocks__/mediapipe.ts'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    environmentOptions: {
      jsdom: {
        pretendToBeVisual: true,
      },
    },
    setupFiles: './src/__tests__/setup.ts',
  },
})
