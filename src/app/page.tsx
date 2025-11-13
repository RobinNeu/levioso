'use client'

import { useCallback, useEffect, useState } from 'react'
import JourneyCanvas from '@/components/journey/JourneyCanvas'
import NodeSidebar from '@/components/journey/NodeSidebar'
import TopNav from '@/components/journey/TopNav'
import StatusBar from '@/components/journey/StatusBar'
import AiPanel from '@/components/journey/AiPanel'
import { JourneyProvider, useJourney, useJourneyFromStorage } from '@/lib/journey/JourneyProvider'
import { snapToGrid, serializeJourney } from '@/lib/journey/utils'

function JourneyBuilderShell() {
  const {
    nodes,
    connections,
    viewport,
    saveJourney,
    loadJourney,
    applyTemplate,
    captureHistory,
    history,
    future,
    undo,
    redo,
    selectedNodeIds,
    removeNode,
    duplicateSelected,
    cycleWarning,
    addNode,
  } = useJourney()
  const loadFromStorage = useJourneyFromStorage()
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])

  const handleSave = useCallback(() => {
    const data = saveJourney()
    setLastSaved(new Date())
    setStatusMessage('Journey saved locally.')
    console.info('Journey JSON', serializeJourney(data.nodes, data.connections))
  }, [saveJourney])

  const handleLoad = useCallback(() => {
    loadFromStorage()
    setStatusMessage('Journey restored from local storage.')
  }, [loadFromStorage])

  const handleClear = useCallback(() => {
    captureHistory()
    loadJourney({ nodes: [], connections: [] })
    setStatusMessage('Canvas cleared.')
  }, [captureHistory, loadJourney])

  const handleTemplateSelect = useCallback(
    (name: string) => {
      if (!name) return
      applyTemplate(name)
      setStatusMessage(`Template “${name}” loaded.`)
    },
    [applyTemplate],
  )

  const runJourneyAudit = useCallback(async () => {
    const description = nodes
      .map((node, index) => `${index + 1}. ${node.label} – ${node.description || 'No description provided.'}`)
      .join('\n')
    return `AI audit summary placeholder:\nNodes: ${nodes.length}\nConnections: ${connections.length}\n\n${description}`
  }, [connections.length, nodes])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return
      }
      const meta = event.metaKey || event.ctrlKey
      if (meta && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) {
          redo()
        } else {
          undo()
        }
      } else if (meta && event.key.toLowerCase() === 'd') {
        event.preventDefault()
        captureHistory()
        duplicateSelected()
      } else if (meta && event.key.toLowerCase() === 's') {
        event.preventDefault()
        handleSave()
      } else if (event.key === 'Delete' || event.key === 'Backspace') {
        if (selectedNodeIds.length > 0) {
          event.preventDefault()
          captureHistory()
          for (const id of selectedNodeIds) {
            removeNode(id)
          }
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [captureHistory, duplicateSelected, handleSave, redo, removeNode, selectedNodeIds, undo])

  const handleAddCustom = useCallback(() => {
    const x = snapToGrid((-viewport.x + 360) / viewport.scale)
    const y = snapToGrid((-viewport.y + 240) / viewport.scale)
    captureHistory()
    addNode({
      type: 'custom',
      label: 'New Journey Step',
      description: '',
      position: { x, y },
      targetAudience: '',
      painPoints: '',
      funnelStage: '',
    })
  }, [addNode, captureHistory, viewport])

  useEffect(() => {
    if (!statusMessage) return
    const timeout = setTimeout(() => setStatusMessage(''), 3000)
    return () => clearTimeout(timeout)
  }, [statusMessage])

  const journeyAnalyseHandler = useCallback(async () => {
    const summary = await runJourneyAudit()
    setStatusMessage('AI journey audit generated (placeholder).')
    return summary
  }, [runJourneyAudit])

  return (
    <div className="flex h-screen flex-col bg-[#f5f7fa] text-slate-900">
      <TopNav
        onSave={handleSave}
        onLoad={handleLoad}
        onClear={handleClear}
        onTemplateSelect={handleTemplateSelect}
        onJourneyAnalyse={journeyAnalyseHandler}
      />
      {statusMessage && (
        <div className="absolute left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow">
          {statusMessage}
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        <NodeSidebar onAddCustom={handleAddCustom} />
        <JourneyCanvas />
        <AiPanel onJourneyAnalyse={journeyAnalyseHandler} />
      </div>
      <StatusBar
        zoom={viewport.scale}
        nodeCount={nodes.length}
        connectionCount={connections.length}
        cycleWarning={cycleWarning}
        onUndo={undo}
        onRedo={redo}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
      />
      <div className="border-t border-white/40 bg-white/70 px-6 py-2 text-xs text-slate-500">
        <div className="flex items-center justify-between">
          <span>Press Space + Drag to pan · Shift + Click for multi-select · Double-click a node to edit.</span>
          {lastSaved && <span>Last saved {lastSaved.toLocaleTimeString()}</span>}
        </div>
      </div>
    </div>
  )
}

export default function JourneyBuilderPage() {
  return (
    <JourneyProvider>
      <JourneyBuilderShell />
    </JourneyProvider>
  )
}
