import type { UserSettings } from "../lib/settings";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Switch } from "./ui/switch";

type SettingsDialogProps = {
  open: boolean;
  settings: UserSettings;
  onOpenChange: (open: boolean) => void;
  onUpdate: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void;
};

function SettingsRow({
  label,
  checked,
  onCheckedChange
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export function SettingsDialog({ open, settings, onOpenChange, onUpdate }: SettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Настройки</DialogTitle>
        </DialogHeader>

        <div className="space-y-1">
          <SettingsRow
            label="Подсвечивать конфликты"
            checked={settings.highlightConflicts}
            onCheckedChange={(next) => onUpdate("highlightConflicts", next)}
          />
          <SettingsRow
            label="Подсвечивать строку/столбец/блок"
            checked={settings.highlightRowColBox}
            onCheckedChange={(next) => onUpdate("highlightRowColBox", next)}
          />
          <SettingsRow label="Вибро-отклик" checked={settings.haptics} onCheckedChange={(next) => onUpdate("haptics", next)} />
        </div>

        <div className="mt-3 space-y-2">
          <p className="text-sm font-medium">Тема</p>
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant={settings.theme === "light" ? "secondary" : "outline"}
              size="sm"
              onClick={() => onUpdate("theme", "light")}
            >
              Светлая
            </Button>
            <Button
              variant={settings.theme === "dark" ? "secondary" : "outline"}
              size="sm"
              onClick={() => onUpdate("theme", "dark")}
            >
              Тёмная
            </Button>
            <Button
              variant={settings.theme === "system" ? "secondary" : "outline"}
              size="sm"
              onClick={() => onUpdate("theme", "system")}
            >
              Системная
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
