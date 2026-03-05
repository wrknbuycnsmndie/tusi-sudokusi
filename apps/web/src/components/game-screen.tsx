import type { CellPos, GameState } from "@sudoku/domain";
import type { UserSettings } from "../lib/settings";
import { formatElapsed } from "../lib/time";
import { Keypad } from "./keypad";
import { SudokuGrid } from "./sudoku-grid";
import { Button } from "./ui/button";

type GameScreenProps = {
  game: GameState;
  settings: UserSettings;
  notesMode: boolean;
  selectedCell: CellPos | null;
  conflicts: CellPos[];
  onSelectCell: (row: number, col: number) => void;
  onInputValue: (value: number) => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onBackHome: () => void;
};

export function GameScreen({
  game,
  settings,
  notesMode,
  selectedCell,
  conflicts,
  onSelectCell,
  onInputValue,
  onErase,
  onToggleNotes,
  onUndo,
  onRedo,
  onBackHome
}: GameScreenProps) {
  return (
    <section className="flex flex-1 flex-col gap-3 rounded-xl border border-border bg-card p-3">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBackHome}>
          Home
        </Button>
        <div className="text-center">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{game.difficulty}</p>
          <p className="text-lg font-semibold">{formatElapsed(game.elapsedMs)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Mistakes</p>
          <p className="font-semibold">{game.mistakes}</p>
        </div>
      </header>

      <SudokuGrid
        puzzle81={game.puzzle81}
        current81={game.current81}
        notesMaskByCell={game.notesMaskByCell}
        selectedCell={selectedCell}
        conflicts={conflicts}
        highlightRowColBox={settings.highlightRowColBox}
        highlightConflicts={settings.highlightConflicts}
        onSelectCell={onSelectCell}
      />

      <Keypad
        notesMode={notesMode}
        onInput={onInputValue}
        onErase={onErase}
        onToggleNotes={onToggleNotes}
        onUndo={onUndo}
        onRedo={onRedo}
      />

      {game.status === "completed" && (
        <div className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-center text-sm">
          Puzzle solved in {formatElapsed(game.elapsedMs)} with {game.mistakes} mistakes.
        </div>
      )}
    </section>
  );
}
