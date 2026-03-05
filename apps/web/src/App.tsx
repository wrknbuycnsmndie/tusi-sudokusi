import { useEffect } from "react";
import { GameScreen } from "./components/game-screen";
import { HomeScreen } from "./components/home-screen";
import { InstallHint } from "./components/install-hint";
import { SettingsDialog } from "./components/settings-dialog";
import { useGameStore } from "./store/game-store";

export default function App() {
  const initialized = useGameStore((state) => state.initialized);
  const screen = useGameStore((state) => state.screen);
  const game = useGameStore((state) => state.game);
  const settings = useGameStore((state) => state.settings);
  const notesMode = useGameStore((state) => state.notesMode);
  const selectedCell = useGameStore((state) => state.selectedCell);
  const conflicts = useGameStore((state) => state.conflicts);
  const settingsOpen = useGameStore((state) => state.settingsOpen);
  const storageWarning = useGameStore((state) => state.storageWarning);

  const initApp = useGameStore((state) => state.initApp);
  const tick = useGameStore((state) => state.tick);
  const startNewGame = useGameStore((state) => state.startNewGame);
  const setScreen = useGameStore((state) => state.setScreen);
  const setSettingsOpen = useGameStore((state) => state.setSettingsOpen);
  const updateSetting = useGameStore((state) => state.updateSetting);
  const selectCell = useGameStore((state) => state.selectCell);
  const inputValue = useGameStore((state) => state.inputValue);
  const eraseValue = useGameStore((state) => state.eraseValue);
  const toggleNotesMode = useGameStore((state) => state.toggleNotesMode);
  const undo = useGameStore((state) => state.undo);
  const redo = useGameStore((state) => state.redo);
  const saveNow = useGameStore((state) => state.saveNow);

  useEffect(() => {
    void initApp();
  }, [initApp]);

  useEffect(() => {
    if (!initialized) {
      return;
    }
    const timer = window.setInterval(() => tick(1000), 1000);
    return () => window.clearInterval(timer);
  }, [initialized, tick]);

  useEffect(() => {
    const onHiddenSave = (): void => {
      void saveNow();
    };
    document.addEventListener("visibilitychange", onHiddenSave);
    window.addEventListener("pagehide", onHiddenSave);
    return () => {
      document.removeEventListener("visibilitychange", onHiddenSave);
      window.removeEventListener("pagehide", onHiddenSave);
    };
  }, [saveNow]);

  if (!initialized) {
    return (
      <main className="safe-page flex min-h-dvh items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading Sudoku...</p>
      </main>
    );
  }

  return (
    <main className="safe-page mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 py-4">
      <InstallHint />
      {storageWarning && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          IndexedDB unavailable. Progress is currently in-memory only.
        </div>
      )}
      {screen === "home" && (
        <HomeScreen
          game={game}
          onStart={startNewGame}
          onResume={() => setScreen("game")}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}
      {screen === "game" && game && (
        <GameScreen
          game={game}
          settings={settings}
          notesMode={notesMode}
          selectedCell={selectedCell}
          conflicts={conflicts}
          onSelectCell={selectCell}
          onInputValue={inputValue}
          onErase={eraseValue}
          onToggleNotes={toggleNotesMode}
          onUndo={undo}
          onRedo={redo}
          onBackHome={() => setScreen("home")}
        />
      )}
      <SettingsDialog
        open={settingsOpen}
        settings={settings}
        onOpenChange={setSettingsOpen}
        onUpdate={updateSetting}
      />
    </main>
  );
}
