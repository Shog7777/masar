// Phone detection with the team's YOLO11n model (classes: 0 = phone, 1 = head), run in the browser.
// The model file is served from this site (public/models). Video frames never leave the device.
//
// The model was exported from best.pt to ONNX at 640x640; on the same letterboxed image the ONNX file
// and best.pt give the same scores. Preprocessing below is that same letterbox: fit in 640, centre,
// grey 114 padding, RGB / 255.

const ORT_VERSION = "1.31.1"; // keep equal to the npm package version
const MODEL_URL = "/models/phone_yolo11n.onnx";
const SIZE = 640;
const ANCHORS = 8400;            // output is [1, 6, 8400]: cx, cy, w, h, phone score, head score
export const PHONE_MIN_CONF = 0.6; // same rule as the training CSV: phone_present = conf >= 0.60

export type PhoneDetector = { detect: (video: HTMLVideoElement) => Promise<number>; close: () => void };

export async function loadPhoneDetector(): Promise<PhoneDetector> {
  const ort = await import("onnxruntime-web/wasm");
  ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
  ort.env.wasm.numThreads = 1; // multi-threading needs cross-origin isolation headers
  const session = await ort.InferenceSession.create(MODEL_URL, { executionProviders: ["wasm"] });

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no 2d canvas");
  const input = new Float32Array(3 * SIZE * SIZE);
  const n = SIZE * SIZE;

  /** Highest phone score in the current frame (0..1). */
  async function detect(video: HTMLVideoElement) {
    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) return 0;
    const s = Math.min(SIZE / w, SIZE / h);
    const nw = Math.round(w * s), nh = Math.round(h * s);
    ctx!.fillStyle = "rgb(114,114,114)";
    ctx!.fillRect(0, 0, SIZE, SIZE);
    ctx!.drawImage(video, (SIZE - nw) >> 1, (SIZE - nh) >> 1, nw, nh);
    const px = ctx!.getImageData(0, 0, SIZE, SIZE).data;
    for (let i = 0; i < n; i++) {
      input[i] = px[i * 4] / 255;
      input[n + i] = px[i * 4 + 1] / 255;
      input[2 * n + i] = px[i * 4 + 2] / 255;
    }
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, SIZE, SIZE]) });
    const data = out[session.outputNames[0]].data as Float32Array;
    let best = 0;
    for (let j = 4 * ANCHORS; j < 5 * ANCHORS; j++) if (data[j] > best) best = data[j];
    return best;
  }

  return { detect, close: () => { session.release().catch(() => {}); } };
}
