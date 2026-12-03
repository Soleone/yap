import { tmpdir } from "node:os";
import { join } from "node:path";
import { record } from "@soleone/showcase/capture";
import { preview } from "vite-plus";

const server = await preview({ preview: { host: "127.0.0.1", port: 4314, strictPort: true } });
const subtitles = `document.querySelector('[aria-label="Subtitles"]')`;
const audio = `document.querySelector('audio')`;

try {
  const take = await record({
    url: server.resolvedUrls.local[0],
    out: "docs/media/demo.webp",
    grid: join(tmpdir(), "yap-demo-frames.png"),
    width: 880,
    viewport: { width: 880, height: 500 },
    start: (page) =>
      page.waitFor(`document.fonts.status === 'loaded' && !!document.querySelector('main button')`),
    async drive(page) {
      await page.sleep(1_000);
      await page.click("Play A walk before the rain");
      await page.waitFor(
        `${subtitles}?.textContent.includes('2 of 3') && ${audio}.currentTime > 0`,
        { timeoutMs: 10_000 },
      );
      await page.waitFor(`${audio}.ended && !${subtitles}`, { timeoutMs: 12_000 });
      await page.sleep(700);
    },
    async verify(page) {
      if (!(await page.eval(`${audio}.ended && !document.querySelector('[role="alert"]')`))) {
        return "The example did not finish playing.";
      }
    },
  });
  console.log(`Recorded ${take.out}\nFrame sheet: ${take.grid}`);
} finally {
  await server.close();
}
