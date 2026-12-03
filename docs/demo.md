# Yap browser replay

Run `pnpm demo` after `pnpm install` and open <http://127.0.0.1:4314>. Play either example, pause or resume from the subtitle card, or use the sentence slider to seek. The palette button changes the theme. The bottom-right links go to the source and Windows installer.

The browser reuses Yap's library row and subtitle card. It plays bundled MP3s instead of opening the Tauri bridge, running a model, or touching the local library. Model downloads, settings, the CLI, the tray, and selected-text capture belong to the desktop app. No account or credential is needed to try the replay.

## Regenerate the media

`showcase capture .` builds the replay, serves it on port 4314, and uses a fresh browser session to record a real run. Stop any existing server on that port first. Capture requires [agent-browser](https://github.com/vercel-labs/agent-browser) with Chromium installed and FFmpeg with `libwebp_anim`. The command verifies the animated WebP, and the recorder prints the path to a frame sheet for visual review.

The bundled speech is synthetic: the original fictional text is in [`src/demo/reads.json`](../src/demo/reads.json). It was generated with the default voice of [Gradium Phonon 31M English (Apache-2.0)](https://huggingface.co/gradium/phonon-31m-en/tree/92741c5b07d085ff840e26fea8ce43110b87852f) using [ptts 0.7.1](https://github.com/gradium-ai/xn-ptts/releases/tag/v0.7.1). No voice was cloned. To regenerate the MP3s, put `ptts` and FFmpeg with `libmp3lame` on PATH and run `pnpm media:audio`. That authoring command may download the public model once; you can pass the local checkpoint directory instead. Neither authoring tool is needed to run the replay.

## Prepare for publication

`pnpm build` produces `dist/`, a static site. Nothing is deployed by the build or the capture script. To publish, choose an approved static host and origin, deploy `dist/` at the site root, and verify the replay and audio there. Then set `live` in [`showcase.json`](../showcase.json), link the same URL under the README pitch, and set it as the GitHub homepage with `gh repo edit Soleone/yap --homepage "$YAP_LIVE_URL"`. Publish those metadata changes and the hero to the default branch, then run `showcase check . --min S` without `--offline`.
