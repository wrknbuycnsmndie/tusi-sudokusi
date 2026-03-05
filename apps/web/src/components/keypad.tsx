import { Button } from "./ui/button";

type KeypadProps = {
  notesMode: boolean;
  onInput: (value: number) => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onUndo: () => void;
  onRedo: () => void;
};

export function Keypad({ notesMode, onInput, onErase, onToggleNotes, onUndo, onRedo }: KeypadProps) {
  return (
    <section className="space-y-2">
      <div className="grid grid-cols-9 gap-1">
        {Array.from({ length: 9 }, (_, index) => index + 1).map((value) => (
          <Button key={value} variant="outline" size="sm" onClick={() => onInput(value)}>
            {value}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2">
        <Button variant="outline" size="sm" onClick={onErase}>
          Erase
        </Button>
        <Button variant={notesMode ? "secondary" : "outline"} size="sm" onClick={onToggleNotes}>
          Notes
        </Button>
        <Button variant="outline" size="sm" onClick={onUndo}>
          Undo
        </Button>
        <Button variant="outline" size="sm" onClick={onRedo}>
          Redo
        </Button>
      </div>
    </section>
  );
}
