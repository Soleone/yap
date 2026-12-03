import { useRef, useState } from "react";
import type { Now } from "@/bridge";
import { Corner, DownloadButton } from "@/components/live/corners";
import { ThemePicker } from "@/components/soleone/theme-picker";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ReadRow } from "@/LibraryPage";
import { PopupCard } from "@/Popup";
import reads from "./reads.json";

const VOICE = "Phonon";
const REPOSITORY = "https://github.com/Soleone/yap";

type ExampleRead = (typeof reads)[number];

/** A replay of the library and subtitle popup, with bundled Phonon audio instead of Tauri. */
export function DemoPage() {
  const audio = useRef<HTMLAudioElement>(null);
  const active = useRef<{ read: ExampleRead; piece: number } | null>(null);
  const [now, setNow] = useState<Now | null>(null);
  const [error, setError] = useState(false);

  function showPlayback() {
    if (!active.current) return;
    const { read, piece } = active.current;
    const player = audio.current!;
    setNow({
      style: "subtitles",
      libraryId: read.id,
      text: read.sentences[piece],
      piece,
      pieces: read.sentences.length,
      elapsed: player.currentTime,
      length: Number.isFinite(player.duration) ? player.duration : null,
      paused: player.paused,
      voice: VOICE,
      app: read.source,
    });
  }

  function stop() {
    active.current = null;
    audio.current!.pause();
    setNow(null);
  }

  function playAudio() {
    void audio.current!.play().catch((cause: unknown) => {
      // Changing sentences or stopping interrupts a play that may still be starting.
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      stop();
      setError(true);
    });
  }

  function playPiece(read: ExampleRead, piece: number) {
    active.current = { read, piece };
    setError(false);
    audio.current!.src = new URL(`./audio/${read.id}-${piece + 1}.mp3`, import.meta.url).href;
    playAudio();
    showPlayback();
  }

  function nextPiece() {
    if (!active.current) return;
    const { read, piece } = active.current;
    if (piece + 1 < read.sentences.length) playPiece(read, piece + 1);
    else stop();
  }

  function togglePause() {
    if (audio.current!.paused) playAudio();
    else audio.current!.pause();
  }

  return (
    <div className="min-h-svh bg-background pb-20 text-foreground">
      <header className="flex items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="font-heading font-medium">Yap</span>
          <p className="text-xs text-muted-foreground">
            Browser replay · Example text and recorded Phonon audio
          </p>
        </div>
        <ThemePicker />
      </header>
      <main className="mx-auto w-full max-w-xl px-6 pt-8 sm:pt-14">
        <h1 className="font-heading text-2xl font-semibold">Library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Play an example read and follow along sentence by sentence.
        </p>
        <ul className="mt-5 divide-y border-y">
          {reads.map((read) => (
            <ReadRow
              key={read.id}
              read={{ title: read.title, pieces: read.sentences.length }}
              details={`${read.source} · ${VOICE} · ${read.sentences.length} sentences`}
              now={now?.libraryId === read.id ? now : null}
              onPlay={(from) => playPiece(read, from)}
              onStop={stop}
            />
          ))}
        </ul>
        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            Couldn't play the example audio. Try again.
          </p>
        )}
        {now && (
          <section aria-label="Subtitles" className="mt-6">
            <PopupCard now={now} onPause={togglePause} onStop={stop} showControls />
          </section>
        )}
      </main>
      <audio
        ref={audio}
        onPlaying={showPlayback}
        onPause={showPlayback}
        onTimeUpdate={showPlayback}
        onEnded={nextPiece}
      />
      <TooltipProvider>
        <Corner side="right">
          <a className="mr-4 text-sm text-muted-foreground hover:text-foreground" href={REPOSITORY}>
            Source
          </a>
          <DownloadButton href={`${REPOSITORY}/releases/latest`} />
        </Corner>
      </TooltipProvider>
    </div>
  );
}
