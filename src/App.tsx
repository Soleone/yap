import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Popup } from "@/Popup";
import { LibraryPage } from "@/LibraryPage";
import { SettingsDialog } from "@/SettingsDialog";
import { UpdateBanner } from "@/UpdateBanner";
import { ThemePicker } from "@/components/soleone/theme-picker";
import { DemoPage } from "@/demo/DemoPage";

export function App() {
  if (isTauri() && getCurrentWindow().label === "popup")
    return (
      <div data-popup className="flex h-svh flex-col justify-end">
        <Popup />
      </div>
    );
  return isTauri() ? <Main /> : <DemoPage />;
}

/** The library, with the settings a click away. */
function Main() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <UpdateBanner />
      <header className="flex items-center justify-between p-4">
        <span className="font-heading font-medium">Yap</span>
        <div className="flex items-center gap-1">
          <SettingsDialog />
          <ThemePicker />
        </div>
      </header>
      <LibraryPage />
    </div>
  );
}
