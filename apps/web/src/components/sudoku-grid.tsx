import { memo } from "react";
import type { CellPos, NotesMaskByCell } from "@sudoku/domain";
import { cn } from "@sudoku/ui";

type SudokuGridProps = {
  puzzle81: string;
  current81: string;
  notesMaskByCell: NotesMaskByCell;
  selectedCell: CellPos | null;
  conflicts: CellPos[];
  highlightRowColBox: boolean;
  highlightConflicts: boolean;
  onSelectCell: (row: number, col: number) => void;
};

function inSameBox(aRow: number, aCol: number, bRow: number, bCol: number): boolean {
  return Math.floor(aRow / 3) === Math.floor(bRow / 3) && Math.floor(aCol / 3) === Math.floor(bCol / 3);
}

function isConflicted(conflicts: CellPos[], row: number, col: number): boolean {
  return conflicts.some((entry) => entry.row === row && entry.col === col);
}

const CellButton = memo(function CellButton({
  index,
  puzzleValue,
  currentValue,
  notesMask,
  selectedCell,
  conflicts,
  highlightRowColBox,
  highlightConflicts,
  onSelect
}: {
  index: number;
  puzzleValue: number;
  currentValue: number;
  notesMask: number;
  selectedCell: CellPos | null;
  conflicts: CellPos[];
  highlightRowColBox: boolean;
  highlightConflicts: boolean;
  onSelect: (row: number, col: number) => void;
}) {
  const row = Math.floor(index / 9);
  const col = index % 9;
  const isSelected = selectedCell?.row === row && selectedCell?.col === col;
  const peerHighlighted =
    !!selectedCell &&
    highlightRowColBox &&
    (selectedCell.row === row || selectedCell.col === col || inSameBox(selectedCell.row, selectedCell.col, row, col));
  const conflict = highlightConflicts && isConflicted(conflicts, row, col);

  return (
    <button
      type="button"
      onClick={() => onSelect(row, col)}
      className={cn(
        "relative flex aspect-square items-center justify-center border border-border text-lg font-medium",
        (row + 1) % 3 === 0 && "border-b-2",
        (col + 1) % 3 === 0 && "border-r-2",
        row % 3 === 0 && "border-t-2",
        col % 3 === 0 && "border-l-2",
        puzzleValue !== 0 && "bg-muted/60 font-bold",
        peerHighlighted && "bg-primary/10",
        isSelected && "ring-2 ring-primary",
        conflict && "bg-destructive/25 text-destructive"
      )}
    >
      {currentValue !== 0 ? (
        <span>{currentValue}</span>
      ) : (
        <div className="grid w-full grid-cols-3 gap-0.5 p-1 text-[10px] leading-none text-muted-foreground">
          {Array.from({ length: 9 }, (_, digit) => digit + 1).map((digit) => (
            <span key={digit} className="flex items-center justify-center">
              {(notesMask & (1 << (digit - 1))) !== 0 ? digit : ""}
            </span>
          ))}
        </div>
      )}
    </button>
  );
});

export function SudokuGrid({
  puzzle81,
  current81,
  notesMaskByCell,
  selectedCell,
  conflicts,
  highlightRowColBox,
  highlightConflicts,
  onSelectCell
}: SudokuGridProps) {
  return (
    <section className="grid grid-cols-9 overflow-hidden rounded-md border-2 border-border bg-card">
      {Array.from({ length: 81 }, (_, index) => {
        const puzzleValue = Number(puzzle81[index]);
        const currentValue = Number(current81[index]);
        const notesMask = notesMaskByCell[index] ?? 0;
        return (
          <CellButton
            key={index}
            index={index}
            puzzleValue={puzzleValue}
            currentValue={currentValue}
            notesMask={notesMask}
            selectedCell={selectedCell}
            conflicts={conflicts}
            highlightRowColBox={highlightRowColBox}
            highlightConflicts={highlightConflicts}
            onSelect={onSelectCell}
          />
        );
      })}
    </section>
  );
}
