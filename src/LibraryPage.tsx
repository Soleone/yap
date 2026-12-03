import { useCallback, useEffect, useId, useState } from "react";
import { Pin, Play, Square, Trash2 } from "lucide-react";
import { bridge, type Now, type Read } from "@/bridge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Slider } from "@/components/ui/slider";

/** Everything yap read, newest first, to play again from any sentence, keep or delete. */
export function LibraryPage() {
  const [reads, setReads] = useState<Read[] | null>(null);
  const [now, setNow] = useState<Now | null>(null);
  const refresh = useCallback(() => void bridge.libraryList().then(setReads), []);

  useEffect(() => {
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [refresh]);

  useEffect(() => bridge.onNow(setNow), []);

  // Saved reads show their progress while they are made.
  const making = reads?.some(({ saving, error }) => saving && !error) ?? false;
  useEffect(() => {
    if (!making) return;
    const timer = setInterval(refresh, 2000);
    return () => clearInterval(timer);
  }, [making, refresh]);

  // A read started from elsewhere, like the yap command, shows up once it plays.
  const playing = now?.libraryId;
  const known = reads?.some(({ id }) => id === playing) ?? true;
  useEffect(() => {
    if (playing != null && !known) refresh();
  }, [playing, known, refresh]);

  if (!reads) return null;
  if (reads.length === 0)
    return (
      <p className="p-6 text-center text-muted-foreground">
        Nothing read yet. Run <Kbd>yap "Hello"</Kbd> in a terminal.
      </p>
    );
  return (
    <ul className="mx-auto flex w-full max-w-xl flex-col divide-y p-6">
      {reads.map((read) => (
        <ReadRow
          key={read.id}
          read={read}
          details={readDetails(read)}
          now={now?.libraryId === read.id ? now : null}
          onPlay={(from) => void bridge.libraryPlay(read.id, from)}
          onStop={() => void bridge.stop()}
          onKeep={() => void bridge.libraryKeep(read.id, !read.kept).then(refresh)}
          onDelete={() => void bridge.libraryDelete(read.id).then(refresh)}
        />
      ))}
    </ul>
  );
}

function readDetails(read: Read) {
  const when = new Date(read.created * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const state = !read.saving
    ? ""
    : read.error
      ? `Couldn't save: ${read.error}`
      : `Saving ${read.ready} of ${read.pieces}`;
  return [state, read.source.app, read.voice, when].filter(Boolean).join(" · ");
}

export function ReadRow({
  read,
  details,
  now,
  onPlay,
  onStop,
  onKeep,
  onDelete,
}: {
  read: Pick<Read, "title" | "pieces"> & Partial<Pick<Read, "saving" | "kept">>;
  details: string;
  now: Now | null;
  onPlay: (from: number) => void;
  onStop: () => void;
  onKeep?: () => void;
  onDelete?: () => void;
}) {
  const [seeking, setSeeking] = useState<number | null>(null);
  const sentenceLabel = useId();

  return (
    <li className="group flex flex-col gap-2 py-3">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${now ? "Stop" : "Play"} ${read.title}`}
          disabled={read.saving}
          onClick={now ? onStop : () => onPlay(0)}
        >
          {now ? <Square /> : <Play />}
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate">{read.title}</p>
          <p className="truncate text-xs text-muted-foreground">{details}</p>
        </div>
        {read.kept && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Kept, never pruned; click to let it go"
            aria-pressed
            onClick={onKeep}
          >
            <Pin className="fill-current" />
          </Button>
        )}
        {(onKeep || onDelete) && (
          <div className="flex opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            {onKeep && !read.kept && (
              <Button variant="ghost" size="icon-sm" aria-label="Keep" onClick={onKeep}>
                <Pin />
              </Button>
            )}
            {onDelete && (
              <Button variant="ghost" size="icon-sm" aria-label="Delete" onClick={onDelete}>
                <Trash2 />
              </Button>
            )}
          </div>
        )}
      </div>
      {now && read.pieces > 1 && (
        <>
          <span id={sentenceLabel} className="sr-only">
            Sentence
          </span>
          <Slider
            aria-labelledby={sentenceLabel}
            min={0}
            max={read.pieces - 1}
            step={1}
            value={[seeking ?? now.piece]}
            onValueChange={(value) => setSeeking((value as readonly number[])[0])}
            onValueCommitted={(value) => {
              setSeeking(null);
              onPlay((value as readonly number[])[0]);
            }}
          />
        </>
      )}
    </li>
  );
}
