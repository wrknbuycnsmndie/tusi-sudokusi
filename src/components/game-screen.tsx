import { getCompletedDigits, type CellPos, type GameState } from "../domain";
import type { UserSettings } from "../lib/settings";
import { formatElapsed } from "../lib/time";
import { Keypad } from "./keypad";
import { SudokuGrid } from "./sudoku-grid";
import { Button } from "./ui/button";

type GameScreenProps = {
  game: GameState;
  settings: UserSettings;
  selectedCell: CellPos | null;
  selectedDigit: number | null;
  conflicts: CellPos[];
  onSelectCell: (row: number, col: number) => void;
  onInputValue: (value: number) => void;
  onErase: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onBackHome: () => void;
};

export function GameScreen({
  game,
  settings,
  selectedCell,
  selectedDigit,
  conflicts,
  onSelectCell,
  onInputValue,
  onErase,
  onUndo,
  onRedo,
  onBackHome
}: GameScreenProps) {
  const completedDigits = getCompletedDigits(game.current81, game.solution81);
  const difficultyLabel: Record<GameState["difficulty"], string> = {
    easy: "Легко",
    normal: "Нормально",
    hard: "Сложно",
    expert: "Эксперт",
    insane: "Безумно"
  };

  return (
    <section className="flex flex-1 flex-col gap-3 rounded-xl border border-border bg-card p-3">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBackHome}>
          Меню
        </Button>
        <div className="text-center">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{difficultyLabel[game.difficulty]}</p>
          <p className="text-lg font-semibold">{formatElapsed(game.elapsedMs)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Ошибки</p>
          <p className="font-semibold">{game.mistakes}</p>
        </div>
      </header>

      <SudokuGrid
        puzzle81={game.puzzle81}
        current81={game.current81}
        selectedCell={selectedCell}
        selectedDigit={selectedDigit}
        conflicts={conflicts}
        highlightRowColBox={settings.highlightRowColBox}
        highlightConflicts={settings.highlightConflicts}
        onSelectCell={onSelectCell}
      />

      <Keypad
        selectedDigit={selectedDigit}
        completedDigits={completedDigits}
        onInput={onInputValue}
        onErase={onErase}
        onUndo={onUndo}
        onRedo={onRedo}
      />

      {game.status === "completed" && (
        <div className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-center text-sm">
          Готово! Время: {formatElapsed(game.elapsedMs)}, ошибок: {game.mistakes}.
        </div>
      )}
    </section>
  );
}
