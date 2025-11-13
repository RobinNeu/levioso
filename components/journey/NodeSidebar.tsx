'use client'

import type { DragEvent } from 'react'
import { SIDEBAR_SECTIONS, NODE_TYPE_CONFIG } from '@/lib/journey/constants'

const DRAG_TYPE = 'application/sellerate-node'

type NodeSidebarProps = {
  onAddCustom?: () => void
}

export default function NodeSidebar({ onAddCustom }: NodeSidebarProps) {
  const handleDragStart = (event: DragEvent<HTMLButtonElement>, type: string, label: string) => {
    const payload = JSON.stringify({ type, label })
    event.dataTransfer.setData(DRAG_TYPE, payload)
    event.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <aside className="w-[280px] shrink-0 border-r border-slate-200 bg-white/80 backdrop-blur-sm overflow-y-auto">
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-900">Components</h2>
          <p className="text-sm text-slate-500">
            Drag and drop stages to the canvas to design the customer journey.
          </p>
        </div>

        {SIDEBAR_SECTIONS.map((section) => {
          const config = NODE_TYPE_CONFIG[section.type]
          return (
            <div key={section.title} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-lg" aria-hidden>
                  {config.icon}
                </span>
                <h3 className="font-semibold text-slate-800">{section.title}</h3>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {section.items.map((item) => (
                  <button
                    key={item}
                    draggable
                    onDragStart={(event) => handleDragStart(event, section.type, item)}
                    className="text-left rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )
        })}

        <div className="pt-4 border-t border-slate-200">
          <button
            onClick={onAddCustom}
            className="w-full rounded-xl border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            + Add Custom Step
          </button>
        </div>
      </div>
    </aside>
  )
}

export { DRAG_TYPE }
