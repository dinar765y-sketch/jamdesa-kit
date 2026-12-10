// Render the Animated Shorts Kit composition 02_bertani ("Petani Pertama", 61.19 s,
// 1836 frames, 1080x1920 @30fps) to JPEG frames with @remotion/renderer renderFrames.
// Adapted from the PROVEN scripts/render-frames-bertani.mjs (bridge-short repo,
// Bertani v3: 13/13 chunks OK, ~6 s/frame on GitHub runners).
//
// Usage: VIDEO=02_bertani node scripts/render-frames-kit.mjs <outDir> <frameRange> [scale]
//   frameRange: "start-end" inclusive, e.g. "25-34" (test) or "0-140" (chunk c01)
//   scale: output size multiplier, e.g. 1 (1080x1920) or 1.3333 (1440x2560 = 2K)
//   VIDEO env var selects the story (remotion.config.ts @story alias); default 01_example.
//   Composition rendered is always "Video" (1080x1920); "Preview" is the 540x960 half-res
//   composition used only for local previews.
//
// The voice track (public/bertani/vo_track.mp3) is NOT needed for frame rendering
// (frames only, no audio mux here) — mux + audio happen locally after download,
// same as Bertani v3: stitch 1836 JPEGs at 30fps + vo_track.mp3 -> PETANI-PERTAMA-KIT.mp4.
import fs from "node:fs";
import path from "node:path";
import { globSync } from "node:fs";
import webpack from "webpack";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const remTmp = process.env.REMOTION_TMP || path.resolve("remotion-tmp");
fs.mkdirSync(remTmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = remTmp;

const outDir = path.resolve(process.argv[2] || "out/kit/frames");
const frameRange = process.argv[3] ? process.argv[3].split("-").map(Number) : undefined;
const scale = process.argv[4] ? Number(process.argv[4]) : 1;
fs.mkdirSync(outDir, { recursive: true });

const video = process.env.VIDEO || "02_bertani";
const browserExecutable =
  process.env.CHROME_EXECUTABLE ||
  globSync("node_modules/.remotion/chrome-headless-shell/**/chrome-headless-shell")[0];
if (!browserExecutable) {
  console.error("no chrome-headless-shell found: run `npx remotion browser ensure` or set CHROME_EXECUTABLE");
  process.exit(1);
}
console.log("story VIDEO:", video);
console.log("browser:", browserExecutable);

// swangle (CPU) + disable-dev-shm-usage: Actions runners have small /dev/shm
// and the Three.js scene OOM'd without the flag (proven in the Bertani v3 workflow).
const chromiumOptions = {
  gl: "swangle",
  flags: { "enable-unsafe-swiftshader": true, "disable-dev-shm-usage": true },
};

console.log("Bundling...");
// Mirror remotion.config.ts: the @story alias (src/videos/<VIDEO>) and the
// Full-light chars -> chars_full swap are defined there via
// Config.overrideWebpackConfig, but bundle() does NOT read remotion.config.ts,
// so they must be passed explicitly as webpackOverride — otherwise imports
// like '@story/takes' fail to resolve (this broke the first GitHub test run).
const webpackOverride = (config) => {
  const full = process.env.REMOTION_LOOK === "full";
  const plugins = full
    ? [
        ...(config.plugins ?? []),
        new webpack.NormalModuleReplacementPlugin(
          /(^|\/)chars\/(rig|charparts|faceLight)$/,
          (r) => {
            r.request = r.request.replace(
              /chars\/(rig|charparts|faceLight)$/,
              "chars_full/$1"
            );
          }
        ),
      ]
    : config.plugins;
  return {
    ...config,
    plugins,
    resolve: {
      ...config.resolve,
      alias: {
        ...(config.resolve?.alias ?? {}),
        "@story": path.resolve(process.cwd(), "src/videos", video),
      },
    },
  };
};
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
  webpackOverride,
});

console.log("Selecting composition Video...");
const composition = await selectComposition({
  serveUrl,
  id: "Video",
  browserExecutable,
  chromiumOptions,
  inputProps: {exp: "hd"},
});
console.log(
  "composition:",
  composition.id,
  composition.width + "x" + composition.height,
  composition.durationInFrames + "f @" + composition.fps + "fps",
  "scale:", scale,
  "-> output:", Math.round(composition.width * scale) + "x" + Math.round(composition.height * scale),
);

const t0 = Date.now();
console.log(
  `Rendering frames ${frameRange ? frameRange[0] + ".." + frameRange[1] : "all"} -> ${outDir} ...`,
);
await renderFrames({
  composition,
  serveUrl,
  outputDir: outDir,
  imageFormat: "jpeg",
  jpegQuality: 85,
  scale,
  concurrency: 2,
  frameRange,
  browserExecutable,
  chromiumOptions,
  inputProps: {exp: "hd"},
  timeoutInMilliseconds: 600000,
  onProgress: ({ renderedFrames, progress }) => {
    if (renderedFrames % 10 === 0 || progress === 1) {
      const el = ((Date.now() - t0) / 1000).toFixed(0);
      console.log(
        `Progress: ${(progress * 100).toFixed(1)}% (rendered ${renderedFrames}/${composition.durationInFrames}, ${el}s elapsed)`,
      );
    }
  },
});
console.log(`Frames done in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outDir}`);
