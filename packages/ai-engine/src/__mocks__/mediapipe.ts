export class FaceDetection {
  onResults(_cb: (...args: any[]) => void) {}
  send(_inputs: { image: any }) {}
}

export class FaceMesh {
  constructor(_opts: { locateFile: (file: string) => string }) {}
  onResults(_cb: (...args: any[]) => void) {}
  send(_inputs: { image: any }) {}
}

export class Camera {
  constructor(_element: HTMLVideoElement, _opts: { onFrame: () => void }) {}
  start() {}
}
