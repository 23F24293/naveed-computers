// Generate one Kokoro WAV per scene from narration.json (Devanagari "tts" text),
// then trim leading/trailing silence and write voice-durations.json.
// Usage: node tts-all.mjs <runDir> [speed]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const RUN = process.argv[2];
const SPEED = process.argv[3] || "1.0";
const BIN = "C:\\Users\\sarca\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin";
const FFMPEG = path.join(BIN, "ffmpeg.exe"), FFPROBE = path.join(BIN, "ffprobe.exe");
const n = JSON.parse(fs.readFileSync(path.join(RUN, "narration.json"), "utf8"));
const out = path.join(RUN, "composition", "assets", "voice");
const raw = path.join(RUN, "voice-raw");
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(raw, { recursive: true });
const durs = {};
for (const s of n.scenes) {
  const rawFile = path.join(raw, `${s.id}.wav`);
  if (!fs.existsSync(rawFile) || process.env.FORCE) {
    console.log("tts", s.id);
    execFileSync("cmd", ["/c", "npx", "-y", "hyperframes@0.10.30", "tts", s.tts, "--voice", n.voice, "--lang", n.lang, "--speed", SPEED, "--output", rawFile], { stdio: "inherit" });
  }
  const file = path.join(out, `${s.id}.wav`);
  // Trim silence at both ends, keep 60 ms of air, cap peaks at -1 dBTP.
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", rawFile, "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,alimiter=limit=0.89",
    "-ar", "24000", "-ac", "1", file]);
  durs[s.id] = Math.round(parseFloat(execFileSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString()) * 1000) / 1000;
}
fs.writeFileSync(path.join(RUN, "voice-durations.json"), JSON.stringify(durs, null, 2));
const total = Object.values(durs).reduce((a, b) => a + b, 0);
console.log(JSON.stringify(durs), "total", total.toFixed(2));
