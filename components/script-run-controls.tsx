import { Loader2, Play, Square } from "lucide-react"

interface ScriptRunControlsProps {
  canRun: boolean
  running: boolean
  missingInputs: (string | false)[]
  onRun: () => void
  onStop: () => void
}

export function ScriptRunControls({ canRun, running, missingInputs, onRun, onStop }: ScriptRunControlsProps) {
  const missing = missingInputs.filter(Boolean)
  return (
    <div className="space-y-3 border-t border-border p-4">
      <p id="script-readiness" className="text-sm text-muted-foreground" role="status">
        {running ? "The script is running." : missing.length ? "Required: " + missing.join(", ") + "." : "Ready to run."}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="mc-button mc-button-primary" aria-describedby="script-readiness"
          disabled={!canRun || missing.length > 0} onClick={onRun}>
          {running ? <><Loader2 className="size-4 animate-spin" /> Running</> : <><Play className="size-4" /> Run</>}
        </button>
        {running && (
          <button type="button" className="mc-button text-destructive" onClick={onStop}>
            <Square className="size-4" /> Stop
          </button>
        )}
      </div>
    </div>
  )
}
