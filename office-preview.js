/*
 * Executive Office Background Preview Engine (100% Browser-Native)
 * Uses MediaPipe ImageSegmenter (selfie_segmenter.tflite) to softly matte the
 * speaker's captured 1080p best_anchor.png into the StarWell Executive Office
 * studio backdrop (with the softly blurred LG monitor behind their left shoulder)
 * + applies subtle warm optical color-matching & edge feathering!
 */

const MEDIAPIPE_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18";
const SEGMENTER_MODEL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";

let segmenterPromise = null;

async function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const vision = await import(`${MEDIAPIPE_CDN}/+esm`);
      const fileset = await vision.FilesetResolver.forVisionTasks(`${MEDIAPIPE_CDN}/wasm`);
      try {
        return await vision.ImageSegmenter.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: SEGMENTER_MODEL, delegate: "GPU" },
          runningMode: "IMAGE",
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      } catch {
        return await vision.ImageSegmenter.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: SEGMENTER_MODEL, delegate: "CPU" },
          runningMode: "IMAGE",
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      }
    })();
  }
  return segmenterPromise;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error("Could not load image for office preview."));
    img.src = src;
  });
}

/**
 * Composites a speaker's anchor PNG (or thumbnail DataURL) into the StarWell Executive Office backdrop.
 * Returns { dataUrl, blob } of a crisp 16:9 1280x720 portrait ready to preview or download for InfiniteTalk!
 */
export async function renderExecutiveOfficePreview(anchorBlobOrUrl, bgUrl = "./assets/executive-office-bg.jpg") {
  let srcUrl = "";
  let revokeSrc = false;
  if (anchorBlobOrUrl instanceof Blob) {
    srcUrl = URL.createObjectURL(anchorBlobOrUrl);
    revokeSrc = true;
  } else {
    srcUrl = String(anchorBlobOrUrl || "");
  }
  if (!srcUrl) throw new Error("No anchor image available for this recording.");

  try {
    const [fgImg, bgImg, segmenter] = await Promise.all([
      loadImage(srcUrl),
      loadImage(bgUrl),
      getSegmenter(),
    ]);

    const W = 1280;
    const H = 720;

    // 1. Draw foreground scaled to cover 1280x720 shifted slightly left-center
    //    so the softly blurred LG monitor stays nicely visible over the speaker's left shoulder!
    const fgCanvas = document.createElement("canvas");
    fgCanvas.width = W;
    fgCanvas.height = H;
    const fgCtx = fgCanvas.getContext("2d", { willReadFrequently: true });

    const scale = Math.max(W / fgImg.width, H / fgImg.height);
    const dw = fgImg.width * scale;
    const dh = fgImg.height * scale;
    const dx = (W - dw) / 2 - W * 0.04; // subtle 4% left offset exposes LG monitor on right!
    const dy = (H - dh) / 2;
    fgCtx.drawImage(fgImg, dx, dy, dw, dh);

    // 2. Run MediaPipe Selfie Segmentation on the foreground canvas
    const segResult = segmenter.segment(fgCanvas);
    const masks = segResult.confidenceMasks || [];
    if (!masks.length) throw new Error("Segmentation mask unavailable.");
    // selfie_segmenter outputs 1 mask (index 0 = person confidence 0..1); multiclass uses index 1
    const personMask = masks.length === 1 ? masks[0] : masks[1];
    const maskFloats = personMask.getAsFloat32Array();
    const mw = personMask.width;
    const mh = personMask.height;

    // 3. Apply smooth sigmoid alpha curve to eliminate harsh binary edges & keep soft hair feather
    const fgData = fgCtx.getImageData(0, 0, W, H);
    const px = fgData.data;
    for (let y = 0; y < H; y++) {
      const my = Math.min(mh - 1, Math.floor((y * mh) / H));
      for (let x = 0; x < W; x++) {
        const mx = Math.min(mw - 1, Math.floor((x * mw) / W));
        const conf = maskFloats[my * mw + mx];
        // Soft smoothstep between 0.28 and 0.72 for clean hair anti-aliasing
        const t = Math.max(0, Math.min(1, (conf - 0.28) / 0.44));
        const alpha = t * t * (3 - 2 * t);
        const i = (y * W + x) * 4;
        // Subtle warm studio daylight grade (+3% warm red/amber lift) to blend naturally with office sunlight
        px[i] = Math.min(255, Math.round(px[i] * 1.02 + 2));
        px[i + 1] = Math.min(255, Math.round(px[i + 1] * 1.01));
        px[i + 3] = Math.round(alpha * 255);
      }
    }
    fgCtx.putImageData(fgData, 0, 0);

    // 4. Composite onto Executive Office studio backdrop
    const outCanvas = document.createElement("canvas");
    outCanvas.width = W;
    outCanvas.height = H;
    const outCtx = outCanvas.getContext("2d");

    // Draw background cover-fit
    const bScale = Math.max(W / bgImg.width, H / bgImg.height);
    const bw = bgImg.width * bScale;
    const bh = bgImg.height * bScale;
    outCtx.drawImage(bgImg, (W - bw) / 2, (H - bh) / 2, bw, bh);

    // Subtle soft ambient drop shadow behind speaker for true 3D depth separation
    outCtx.save();
    outCtx.filter = "drop-shadow(0px 10px 24px rgba(15, 23, 42, 0.28))";
    outCtx.drawImage(fgCanvas, 0, 0);
    outCtx.restore();

    const dataUrl = outCanvas.toDataURL("image/png");
    const blob = await new Promise((resolve) => outCanvas.toBlob((b) => resolve(b), "image/png"));
    return { dataUrl, blob };
  } finally {
    if (revokeSrc) URL.revokeObjectURL(srcUrl);
  }
}
