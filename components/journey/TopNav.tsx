'use client'

import { JOURNEY_TEMPLATES } from '@/lib/journey/constants'

type TopNavProps = {
  onSave: () => void
  onLoad: () => void
  onClear: () => void
  onTemplateSelect: (name: string) => void
  onJourneyAnalyse: () => void
}

export default function TopNav({ onSave, onLoad, onClear, onTemplateSelect, onJourneyAnalyse }: TopNavProps) {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white/80 px-6 py-3 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-lg font-semibold">
          SB
        </div>
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Sellerate Journey Builder</h1>
          <p className="text-xs text-slate-500">Map funnels, orchestrate customer journeys, and optimise growth.</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <select
          onChange={(event) => onTemplateSelect(event.target.value)}
          defaultValue=""
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <option value="" disabled>
            Load template
          </option>
          {JOURNEY_TEMPLATES.map((template) => (
            <option key={template.name} value={template.name}>
              {template.name}
            </option>
          ))}
        </select>

        <button
          onClick={onJourneyAnalyse}
          className="hidden md:inline-flex h-10 items-center rounded-xl border border-primary/20 bg-primary/10 px-4 text-sm font-medium text-primary transition hover:bg-primary/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          AI Journey Audit
        </button>

        <button
          onClick={onSave}
          className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          Save
        </button>
        <button
          onClick={onLoad}
          className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          Load
        </button>
        <button
          onClick={onClear}
          className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
        >
          Clear
        </button>
      </div>
    </header>
  )
}
