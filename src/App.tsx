import { GameScreen } from "./components/game-screen";
import { HomeScreen } from "./components/home-screen";
import { InstallHint } from "./components/install-hint";
import { SettingsDialog } from "./components/settings-dialog";
import { useGameStore } from "./store/game-store";

export default function App() {
  const initialized = useGameStore((state) => state.initialized);
  const screen = useGameStore((state) => state.screen);
  const generating = useGameStore((state) => state.generating);
  const game = useGameStore((state) => state.game);
  const games = useGameStore((state) => state.games);
  const settings = useGameStore((state) => state.settings);
  const selectedCell = useGameStore((state) => state.selectedCell);
  const selectedDigit = useGameStore((state) => state.selectedDigit);
  const conflicts = useGameStore((state) => state.conflicts);
  const settingsOpen = useGameStore((state) => state.settingsOpen);
  const storageWarning = useGameStore((state) => state.storageWarning);

  const startNewGame = useGameStore((state) => state.startNewGame);
  const loadGameById = useGameStore((state) => state.loadGameById);
  const removeGameById = useGameStore((state) => state.removeGameById);
  const setScreen = useGameStore((state) => state.setScreen);
  const toggleThemeQuick = useGameStore((state) => state.toggleThemeQuick);
  const setSettingsOpen = useGameStore((state) => state.setSettingsOpen);
  const updateSetting = useGameStore((state) => state.updateSetting);
  const selectCell = useGameStore((state) => state.selectCell);
  const inputValue = useGameStore((state) => state.inputValue);
  const eraseValue = useGameStore((state) => state.eraseValue);
  const undo = useGameStore((state) => state.undo);
  const redo = useGameStore((state) => state.redo);

  if (!initialized) {
    return (
      <main className="safe-page flex min-h-dvh items-center justify-center">
        <p className="text-sm text-muted-foreground">Загрузка Sudoku...</p>
      </main>
    );
  }

  return (
    <main className="safe-page mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 py-4">
      <InstallHint />
      {storageWarning && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          IndexedDB недоступен. Прогресс сохранится только в памяти до перезагрузки.
        </div>
      )}
      {screen === "home" && (
        <HomeScreen
          game={game}
          games={games}
          generating={generating}
          onStart={startNewGame}
          onResume={() => setScreen("game")}
          onLoadGame={loadGameById}
          onDeleteGame={removeGameById}
          onToggleTheme={toggleThemeQuick}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}
      {screen === "game" && game && (
        <GameScreen
          game={game}
          settings={settings}
          selectedCell={selectedCell}
          selectedDigit={selectedDigit}
          conflicts={conflicts}
          onSelectCell={selectCell}
          onInputValue={inputValue}
          onErase={eraseValue}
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
