import { useMemo, useState } from "react";
import { isIosSafari, isStandaloneDisplay } from "../lib/install-hint";
import { Button } from "./ui/button";

export function InstallHint() {
  const [dismissed, setDismissed] = useState(false);

  const shouldShow = useMemo(() => {
    if (dismissed) {
      return false;
    }
    return isIosSafari() && !isStandaloneDisplay();
  }, [dismissed]);

  if (!shouldShow) {
    return null;
  }

  return (
    <section className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm">
      <p className="font-semibold">Install on iPhone</p>
      <p className="mt-1 text-muted-foreground">In Safari: Share icon -&gt; Add to Home Screen for fullscreen offline play.</p>
      <Button className="mt-2" variant="outline" size="sm" onClick={() => setDismissed(true)}>
        Dismiss
      </Button>
    </section>
  );
}
