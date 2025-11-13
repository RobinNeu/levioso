'use client'

type StatusBarProps = {
  zoom: number
  nodeCount: number
  connectionCount: number
  cycleWarning: string | null
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
}

export default function StatusBar({
  zoom,
  nodeCount,
  connectionCount,
  cycleWarning,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: StatusBarProps) {
  return (
    <footer className="flex h-11 items-center justify-between border-t border-slate-200 bg-white/80 px-6 text-xs text-slate-600 backdrop-blur">
      <div className="flex items-center gap-4">
        <span>Zoom: {Math.round(zoom * 100)}%</span>
        <span>Nodes: {nodeCount}</span>
        <span>Connections: {connectionCount}</span>
        {cycleWarning && <span className="text-amber-600">⚠️ {cycleWarning}</span>}
      </div>
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 transition enabled:hover:border-primary enabled:hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Undo
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 transition enabled:hover:border-primary enabled:hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Redo
        </button>
      </div>
    </footer>
  )
}
