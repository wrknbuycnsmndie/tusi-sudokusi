import type { Difficulty, GameState } from "@sudoku/domain";
import { Button } from "./ui/button";

type HomeScreenProps = {
  game: GameState | null;
  onStart: (difficulty: Difficulty) => void;
  onResume: () => void;
  onOpenSettings: () => void;
};

export function HomeScreen({ game, onStart, onResume, onOpenSettings }: HomeScreenProps) {
  return (
    <section className="flex flex-1 flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Tusi Sudokusi</h1>
        <p className="text-sm text-muted-foreground">Portfolio-grade Sudoku PWA. Offline first.</p>
      </header>

      {game && (
        <Button variant="secondary" onClick={onResume}>
          Resume Last Game
        </Button>
      )}

      <div className="grid grid-cols-3 gap-2">
        <Button onClick={() => onStart("easy")}>Easy</Button>
        <Button onClick={() => onStart("medium")}>Medium</Button>
        <Button onClick={() => onStart("hard")}>Hard</Button>
      </div>

      <Button variant="outline" onClick={onOpenSettings}>
        Settings
      </Button>
    </section>
  );
}
