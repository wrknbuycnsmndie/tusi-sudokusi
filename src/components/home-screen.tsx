import type { Difficulty, GameState } from "../domain";
import type { GameRecord } from "../storage";
import { formatElapsed } from "../lib/time";
import { Button } from "./ui/button";

type HomeScreenProps = {
  game: GameState | null;
  games: GameRecord[];
  generating: boolean;
  onStart: (difficulty: Difficulty) => Promise<void>;
  onResume: () => void;
  onLoadGame: (gameId: string) => Promise<void>;
  onDeleteGame: (gameId: string) => Promise<void>;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
};

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Легко",
  normal: "Нормально",
  hard: "Сложно",
  expert: "Эксперт",
  insane: "Безумно"
};

function formatDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(timestamp);
}

function GameItem({
  item,
  onLoad,
  onDelete
}: {
  item: GameRecord;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-semibold">{DIFFICULTY_LABEL[item.difficulty]}</p>
        <span className="text-xs text-muted-foreground">
          {item.completedAt ? "Завершена" : "В процессе"} · {formatDateTime(item.updatedAt)}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Время: {formatElapsed(item.elapsedMs)} · Ошибки: {item.mistakes}
      </p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={() => onLoad(item.id)}>
          Загрузить
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(item.id)}>
          Удалить
        </Button>
      </div>
    </div>
  );
}

export function HomeScreen({
  game,
  games,
  generating,
  onStart,
  onResume,
  onLoadGame,
  onDeleteGame,
  onToggleTheme,
  onOpenSettings
}: HomeScreenProps) {
  const activeGames = games.filter((entry) => !entry.completedAt);
  const completedGames = games.filter((entry) => !!entry.completedAt);

  return (
    <section className="flex flex-1 flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <header className="space-y-2 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Sudoku PWA</p>
        <h1 className="text-3xl font-bold">Туси Судокуси</h1>
        <p className="text-sm text-muted-foreground">Играйте офлайн, продолжайте в любой момент.</p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={onToggleTheme}>
          Сменить тему
        </Button>
        <Button variant="outline" onClick={onOpenSettings}>
          Настройки
        </Button>
      </div>

      {game && (
        <Button variant="secondary" onClick={onResume}>
          Продолжить текущую игру
        </Button>
      )}

      <div className="space-y-2">
        <p className="text-sm font-medium">Новая игра</p>
        <div className="grid grid-cols-2 gap-2">
          <Button disabled={generating} onClick={() => void onStart("easy")}>
            Легко
          </Button>
          <Button disabled={generating} onClick={() => void onStart("normal")}>
            Нормально
          </Button>
          <Button disabled={generating} onClick={() => void onStart("hard")}>
            Сложно
          </Button>
          <Button disabled={generating} onClick={() => void onStart("expert")}>
            Эксперт
          </Button>
          <Button className="col-span-2" disabled={generating} onClick={() => void onStart("insane")}>
            Безумно
          </Button>
        </div>
      </div>

      {generating && <p className="text-sm text-muted-foreground">Генерируем поле, это может занять несколько секунд...</p>}

      <div className="space-y-2">
        <p className="text-sm font-medium">Игры в процессе</p>
        <div className="space-y-2">
          {activeGames.length === 0 && <p className="text-xs text-muted-foreground">Пока нет активных игр.</p>}
          {activeGames.map((entry) => (
            <GameItem key={entry.id} item={entry} onLoad={(id) => void onLoadGame(id)} onDelete={(id) => void onDeleteGame(id)} />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Завершённые игры</p>
        <div className="space-y-2">
          {completedGames.length === 0 && <p className="text-xs text-muted-foreground">Пока нет завершённых игр.</p>}
          {completedGames.map((entry) => (
            <GameItem key={entry.id} item={entry} onLoad={(id) => void onLoadGame(id)} onDelete={(id) => void onDeleteGame(id)} />
          ))}
        </div>
      </div>
    </section>
  );
}
