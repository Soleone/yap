import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { ThemeProvider } from "@/components/soleone/theme";
import { DemoPage } from "./DemoPage";
import reads from "./reads.json";

test("demo.library: the first screen labels the replay and offers each read without setup", () => {
  const page = renderToStaticMarkup(
    <ThemeProvider themes={[]} storageKey="yap.theme">
      <DemoPage />
    </ThemeProvider>,
  );
  expect(page).toContain("Browser replay · Example text and recorded Phonon audio");
  for (const read of reads) expect(page).toContain(`aria-label="Play ${read.title}"`);
  expect(page).toContain('href="https://github.com/Soleone/yap/releases/latest"');
});

test("demo.library: every example sentence has a bundled recording", () => {
  for (const { id, sentences } of reads) {
    for (const piece of sentences.keys()) {
      const recording = new URL(`./audio/${id}-${piece + 1}.mp3`, import.meta.url);
      expect(existsSync(recording), recording.pathname).toBe(true);
    }
  }
});
