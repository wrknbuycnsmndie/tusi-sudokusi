import { Button } from "./ui/button";

type KeypadProps = {
  selectedDigit: number | null;
  completedDigits: number[];
  onInput: (value: number) => void;
  onErase: () => void;
  onUndo: () => void;
  onRedo: () => void;
};

export function Keypad({
  selectedDigit,
  completedDigits,
  onInput,
  onErase,
  onUndo,
  onRedo
}: KeypadProps) {
  const availableDigits = Array.from({ length: 9 }, (_, index) => index + 1).filter(
    (value) => !completedDigits.includes(value)
  );

  return (
    <section className="space-y-2">
      <div className="grid grid-cols-9 gap-1">
        {availableDigits.map((value) => (
          <Button
            key={value}
            variant={selectedDigit === value ? "secondary" : "outline"}
            size="sm"
            onClick={() => onInput(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Button className="w-full" variant="outline" size="sm" onClick={onErase}>
          Стереть
        </Button>
        <Button className="w-full" variant="outline" size="sm" onClick={onUndo}>
          Назад
        </Button>
        <Button className="w-full" variant="outline" size="sm" onClick={onRedo}>
          Вперёд
        </Button>
      </div>
    </section>
  );
}
