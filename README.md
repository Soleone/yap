# Yap

Listen to selected text, files, or terminal output, and replay anything Yap has read. Yap is a Windows tray app that turns text into speech on your computer.

[Try it in your browser](https://yap.soleone.xyz)

![Yap browser replay: play a read from the library and follow its highlighted subtitles](docs/media/demo.webp)

## Get Yap

[Download the Windows installer](https://github.com/Soleone/yap/releases/latest). It installs the tray app and puts `yap` on your PATH. Open a new PowerShell window after installing, then try:

```powershell
yap "Read this aloud."
Get-Content -Raw .\notes.txt | yap
```

Set a hotkey in Yap's settings to read selected text without opening a terminal. Open Yap from the tray to replay a past read or jump to a sentence. The default voice model downloads on first use; speech runs locally, and Yap keeps your reading history and audio on your computer.

## Browser replay

The loop above shows the browser replay: pick an example in the library, then follow the subtitles, pause, or skip to another sentence. The page uses original example text and recordings made with Phonon. It doesn't generate new speech or access your desktop library.

## Development

With Node.js and pnpm, install dependencies with `pnpm install`, then run `pnpm demo` and open <http://127.0.0.1:4314>. The replay needs no model download, backend, or account. On Windows, use `pnpm build:tauri` to build the desktop installer.

See [demo and capture notes](docs/demo.md) to regenerate the loop or prepare a static build.
