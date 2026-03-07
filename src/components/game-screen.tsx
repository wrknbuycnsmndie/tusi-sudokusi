import { useMemo, type CSSProperties } from "react";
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

type ConfettiPiece = {
  id: number;
  x: number;
  fall: number;
  drift: number;
  spin: number;
  delay: number;
  duration: number;
  scale: number;
  color: string;
};

const CONFETTI_COLORS = [
  "hsl(214 84% 56%)",
  "hsl(45 93% 47%)",
  "hsl(145 64% 45%)",
  "hsl(8 84% 58%)",
  "hsl(278 64% 58%)"
];

function createConfettiPieces(seed: number, count = 72): ConfettiPiece[] {
  let value = seed || 1;
  const random = () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };

  return Array.from({ length: count }, (_, id) => ({
    id,
    x: random() * 100,
    fall: 102 + random() * 36,
    drift: -72 + random() * 144,
    spin: 260 + random() * 1120,
    delay: random() * 1800,
    duration: 3000 + random() * 2200,
    scale: 0.7 + random() * 0.8,
    color: CONFETTI_COLORS[Math.floor(random() * CONFETTI_COLORS.length)] ?? CONFETTI_COLORS[0]
  }));
}

type ConfettiStyle = CSSProperties & {
  "--x": string;
  "--fall": string;
  "--drift": string;
  "--spin": string;
  "--delay": string;
  "--duration": string;
  "--scale": string;
  "--color": string;
};

function ConfettiBurst({ seed }: { seed: number }) {
  const pieces = useMemo(() => createConfettiPieces(seed), [seed]);

  return (
    <div className="win-confetti win-confetti-fullscreen" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="win-confetti-piece"
          style={
            {
              "--x": `${piece.x}%`,
              "--fall": `${piece.fall}vh`,
              "--drift": `${piece.drift}px`,
              "--spin": `${piece.spin}deg`,
              "--delay": `${piece.delay}ms`,
              "--duration": `${piece.duration}ms`,
              "--scale": String(piece.scale),
              "--color": piece.color
            } as ConfettiStyle
          }
        />
      ))}
    </div>
  );
}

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
  const confettiSeed = ((game.createdAt ?? 0) ^ game.elapsedMs ^ (game.mistakes << 8)) >>> 0;
  const difficultyLabel: Record<GameState["difficulty"], string> = {
    easy: "Легко",
    normal: "Нормально",
    hard: "Сложно",
    expert: "Эксперт",
    insane: "Безумно"
  };

  return (
    <>
      {game.status === "completed" && <ConfettiBurst seed={confettiSeed} />}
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
          <div className="rounded-lg border-2 border-primary/50 bg-primary/15 px-4 py-3 text-center" role="status" aria-live="polite">
            <p className="text-base font-semibold text-primary">Поздравляем, Вы выиграли!</p>
            <p className="mt-1 text-sm text-foreground/90">
              Судоку решено. Время: {formatElapsed(game.elapsedMs)}, ошибок: {game.mistakes}.
            </p>
          </div>
        )}
      </section>
    </>
  );
}

