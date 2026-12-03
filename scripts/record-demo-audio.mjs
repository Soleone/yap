import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import reads from "../src/demo/reads.json" with { type: "json" };

const model =
  process.argv[2] ?? "hf://gradium/phonon-31m-en@92741c5b07d085ff840e26fea8ce43110b87852f";
const output = new URL("../src/demo/audio/", import.meta.url);
mkdirSync(output, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), "yap-demo-audio-"));
try {
  for (const { id, sentences } of reads) {
    for (const [piece, text] of sentences.entries()) {
      const wav = join(temp, "piece.wav");
      execFileSync("ptts", ["--model", model, "--lang", "en", "--quant", "q8", "-o", wav, text]);
      execFileSync("ffmpeg", [
        "-loglevel",
        "error",
        "-y",
        "-i",
        wav,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "48k",
        fileURLToPath(new URL(`${id}-${piece + 1}.mp3`, output)),
      ]);
    }
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
