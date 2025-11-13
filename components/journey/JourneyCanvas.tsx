'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  memo,
} from 'react'
import type {
  DragEvent as ReactDragEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
} from 'react'
import { NODE_TYPE_CONFIG } from '@/lib/journey/constants'
import { useJourney } from '@/lib/journey/JourneyProvider'
import { JourneyNode } from '@/lib/journey/types'
import { DRAG_TYPE } from './NodeSidebar'
import { GRID_SIZE, snapToGrid } from '@/lib/journey/utils'

const MIN_ZOOM = 0.35
const MAX_ZOOM = 2.1

function useKeyPress(targetKey: string) {
  const [pressed, setPressed] = useState(false)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === targetKey) {
        setPressed(true)
      }
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === targetKey) {
        setPressed(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [targetKey])
  return pressed
}

type NodeViewProps = {
  node: JourneyNode
  selected: boolean
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>, node: JourneyNode) => void
  onContextMenu: (event: ReactMouseEvent<HTMLDivElement>, node: JourneyNode) => void
  onStartConnection: (
    event: ReactPointerEvent<HTMLDivElement>,
    node: JourneyNode,
    handle: 'source' | 'target',
  ) => void
  onFinishInlineEdit: (nodeId: string, changes: Partial<JourneyNode>) => void
}

const NodeView = memo(function NodeView({
  node,
  selected,
  onPointerDown,
  onContextMenu,
  onStartConnection,
  onFinishInlineEdit,
}: NodeViewProps) {
  const [editing, setEditing] = useState(false)
  const [draftLabel, setDraftLabel] = useState(node.label)
  const [draftDescription, setDraftDescription] = useState(node.description)
  const labelRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDraftLabel(node.label)
    setDraftDescription(node.description)
  }, [node.description, node.label])

  useEffect(() => {
    if (editing) {
      labelRef.current?.focus()
      labelRef.current?.select()
    }
  }, [editing])

  const config = NODE_TYPE_CONFIG[node.type] ?? NODE_TYPE_CONFIG.custom

  const stopEvent = (event: ReactPointerEvent | ReactMouseEvent) => {
    event.stopPropagation()
  }

  const finishEditing = () => {
    setEditing(false)
    const changes: Partial<JourneyNode> = {}
    if (draftLabel !== node.label) {
      changes.label = draftLabel
    }
    if (draftDescription !== node.description) {
      changes.description = draftDescription
    }
    if (Object.keys(changes).length > 0) {
      onFinishInlineEdit(node.id, changes)
    }
  }

  return (
    <div
      className={`group relative w-[220px] rounded-2xl border border-slate-200 p-4 shadow-sm transition ${
        selected ? 'ring-2 ring-primary/60 shadow-lg' : 'hover:shadow-md'
      }`}
      style={{
        backgroundColor: config.color,
      }}
      onPointerDown={(event) => onPointerDown(event, node)}
      onContextMenu={(event) => onContextMenu(event, node)}
      onDoubleClick={() => setEditing(true)}
    >
      <div className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-slate-400 bg-white" data-handle="target" data-node-id={node.id} onPointerDown={(event) => onStartConnection(event, node, 'target')} />
      <div className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-slate-400 bg-white" data-handle="source" data-node-id={node.id} onPointerDown={(event) => onStartConnection(event, node, 'source')} />
      <div className="flex items-start gap-3">
        <span className="text-2xl" aria-hidden>
          {config.icon}
        </span>
        <div className="flex-1 space-y-2">
          {editing ? (
            <div className="space-y-2" onPointerDown={stopEvent} onContextMenu={stopEvent}>
              <input
                ref={labelRef}
                value={draftLabel}
                onChange={(event) => setDraftLabel(event.target.value)}
                onBlur={finishEditing}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    finishEditing()
                  }
                  if (event.key === 'Escape') {
                    setEditing(false)
                    setDraftLabel(node.label)
                    setDraftDescription(node.description)
                  }
                }}
                className="w-full rounded-xl border border-slate-300 bg-white/90 px-2 py-1 text-sm font-semibold text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
              <textarea
                value={draftDescription}
                onChange={(event) => setDraftDescription(event.target.value)}
                onBlur={finishEditing}
                rows={2}
                className="w-full rounded-xl border border-slate-300 bg-white/90 px-2 py-1 text-xs text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
            </div>
          ) : (
            <div>
              <div className="text-sm font-semibold text-slate-900">{node.label}</div>
              <p className="mt-1 text-xs text-slate-600">{node.description || 'Double-click to describe this step.'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

NodeView.displayName = 'NodeView'

type ContextMenuState = {
  x: number
  y: number
  nodeId: string
}

type DragState = {
  nodeIds: string[]
  pointerStart: { x: number; y: number }
  initialPositions: Record<string, { x: number; y: number }>
}

type PanState = {
  pointerStart: { x: number; y: number }
  viewportStart: { x: number; y: number }
}

type ConnectionPreview = {
  sourceId: string
  start: { x: number; y: number }
  current: { x: number; y: number }
}

export default function JourneyCanvas() {
  const {
    nodes,
    connections,
    viewport,
    setViewport,
    addNode,
    moveNodes,
    captureHistory,
    selectExclusive,
    setSelection,
    clearSelection,
    selectedNodeIds,
    addConnection,
    removeNode,
    duplicateSelected,
    updateNode,
  } = useJourney()
  const canvasRef = useRef<HTMLDivElement>(null)
  const spacePressed = useKeyPress('Space')
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [panState, setPanState] = useState<PanState | null>(null)
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [connectionPreview, setConnectionPreview] = useState<ConnectionPreview | null>(null)

  const isSelected = useCallback(
    (id: string) => selectedNodeIds.includes(id),
    [selectedNodeIds],
  )

  const getWorldPosition = useCallback(
    (clientX: number, clientY: number) => {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return { x: 0, y: 0 }
      const x = (clientX - rect.left - viewport.x) / viewport.scale
      const y = (clientY - rect.top - viewport.y) / viewport.scale
      return { x, y }
    },
    [viewport.scale, viewport.x, viewport.y],
  )

  const handleDrop = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault()
      const payload = event.dataTransfer.getData(DRAG_TYPE)
      if (!payload) return
      try {
        const parsed = JSON.parse(payload) as { type: JourneyNode['type']; label: string }
        const { x, y } = getWorldPosition(event.clientX, event.clientY)
        captureHistory()
        addNode({
          type: parsed.type,
          label: parsed.label,
          description: '',
          position: { x: snapToGrid(x), y: snapToGrid(y) },
          targetAudience: '',
          painPoints: '',
          funnelStage: '',
        })
      } catch (error) {
        console.error('Failed to parse dragged node', error)
      }
    },
    [addNode, captureHistory, getWorldPosition],
  )

  const handleDragOver = useCallback((event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }, [])

  const handlePointerDownOnNode = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, node: JourneyNode) => {
      if (event.button !== 0) return
      event.stopPropagation()
      setContextMenu(null)

      if (spacePressed) {
        setPanState({
          pointerStart: { x: event.clientX, y: event.clientY },
          viewportStart: { ...viewport },
        })
        return
      }

      let nextSelection = selectedNodeIds
      if (event.shiftKey) {
        const set = new Set(selectedNodeIds)
        if (set.has(node.id)) {
          set.delete(node.id)
        } else {
          set.add(node.id)
        }
        nextSelection = Array.from(set)
        setSelection(nextSelection)
      } else if (!selectedNodeIds.includes(node.id)) {
        nextSelection = [node.id]
        selectExclusive(node.id)
      }

      const initialPositions: Record<string, { x: number; y: number }> = {}
      const idsToDrag = nextSelection.length > 0 ? nextSelection : [node.id]
      for (const id of idsToDrag) {
        const currentNode = nodes.find((item) => item.id === id)
        if (currentNode) {
          initialPositions[id] = { ...currentNode.position }
        }
      }
      captureHistory()
      setDragState({
        nodeIds: idsToDrag,
        pointerStart: { x: event.clientX, y: event.clientY },
        initialPositions,
      })
      ;(event.target as HTMLElement).setPointerCapture(event.pointerId)
    },
    [captureHistory, nodes, selectExclusive, selectedNodeIds, setPanState, setSelection, spacePressed, viewport],
  )

  const handlePointerMove = useCallback(
    (event: PointerEvent) => {
      if (dragState) {
        event.preventDefault()
        const deltaX = (event.clientX - dragState.pointerStart.x) / viewport.scale
        const deltaY = (event.clientY - dragState.pointerStart.y) / viewport.scale
        const updates = dragState.nodeIds.map((id) => {
          const initial = dragState.initialPositions[id]
          return {
            id,
            position: {
              x: snapToGrid(initial.x + deltaX),
              y: snapToGrid(initial.y + deltaY),
            },
          }
        })
        moveNodes(updates)
      } else if (panState) {
        event.preventDefault()
        const x = panState.viewportStart.x + (event.clientX - panState.pointerStart.x)
        const y = panState.viewportStart.y + (event.clientY - panState.pointerStart.y)
        setViewport({ x, y, scale: viewport.scale })
      } else if (connectionPreview) {
        const current = getWorldPosition(event.clientX, event.clientY)
        setConnectionPreview({ ...connectionPreview, current })
      }
    },
    [connectionPreview, dragState, getWorldPosition, moveNodes, panState, setViewport, viewport.scale],
  )

  useEffect(() => {
    const handlePointerUp = (event: PointerEvent) => {
      if (dragState) {
        setDragState(null)
      }
      if (panState) {
        setPanState(null)
      }
      if (connectionPreview) {
        const targetElement = event.target as HTMLElement | null
        const handleType = targetElement?.dataset.handle
        const nodeId = targetElement?.dataset.nodeId
        if (handleType === 'target' && nodeId && nodeId !== connectionPreview.sourceId) {
          captureHistory()
          addConnection(connectionPreview.sourceId, nodeId)
        }
        setConnectionPreview(null)
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [addConnection, captureHistory, connectionPreview, dragState, handlePointerMove, panState])

  const handleBackgroundPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      setContextMenu(null)
      if (event.button !== 0) return
      if (spacePressed) {
        setPanState({
          pointerStart: { x: event.clientX, y: event.clientY },
          viewportStart: { ...viewport },
        })
      } else {
        clearSelection()
      }
    },
    [clearSelection, spacePressed, viewport],
  )

  const handleWheel = useCallback(
    (event: ReactWheelEvent<HTMLDivElement>) => {
      event.preventDefault()
      const delta = event.deltaY * -0.001
      const nextScale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, viewport.scale + delta))
      if (nextScale === viewport.scale) return
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) {
        setViewport({ ...viewport, scale: nextScale })
        return
      }
      const worldX = (event.clientX - rect.left - viewport.x) / viewport.scale
      const worldY = (event.clientY - rect.top - viewport.y) / viewport.scale
      const x = event.clientX - rect.left - worldX * nextScale
      const y = event.clientY - rect.top - worldY * nextScale
      setViewport({ x, y, scale: nextScale })
    },
    [setViewport, viewport],
  )

  const handleContextMenu = useCallback((event: ReactMouseEvent<HTMLDivElement>, node: JourneyNode) => {
    event.preventDefault()
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      nodeId: node.id,
    })
  }, [])

  const handleStartConnection = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, node: JourneyNode, handle: 'source' | 'target') => {
      event.stopPropagation()
      if (handle !== 'source') return
      const start = getWorldPosition(event.clientX, event.clientY)
      setConnectionPreview({
        sourceId: node.id,
        start,
        current: start,
      })
    },
    [getWorldPosition],
  )

  const commitInlineEdit = useCallback(
    (nodeId: string, changes: Partial<JourneyNode>) => {
      if (Object.keys(changes).length === 0) return
      captureHistory()
      updateNode(nodeId, changes)
    },
    [captureHistory, updateNode],
  )

  const handleContextAction = useCallback(
    (action: 'delete' | 'duplicate') => {
      if (!contextMenu) return
      if (action === 'delete') {
        captureHistory()
        removeNode(contextMenu.nodeId)
      } else if (action === 'duplicate') {
        setSelection([contextMenu.nodeId])
        captureHistory()
        duplicateSelected()
      }
      setContextMenu(null)
    },
    [captureHistory, contextMenu, duplicateSelected, removeNode, setSelection],
  )

  const gridStyle = useMemo(
    () => ({
      backgroundSize: `${GRID_SIZE * viewport.scale}px ${GRID_SIZE * viewport.scale}px`,
      backgroundImage:
        'linear-gradient(to right, rgba(15, 23, 42, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.05) 1px, transparent 1px)',
    }),
    [viewport.scale],
  )

  return (
    <div className="relative flex-1 overflow-hidden bg-[#f5f7fa]" onWheel={handleWheel}>
      <div
        ref={canvasRef}
        className="relative h-full w-full"
        onPointerDown={handleBackgroundPointerDown}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})`,
            transformOrigin: '0 0',
            ...gridStyle,
          }}
        >
          {connections.map((connection) => {
            const source = nodes.find((node) => node.id === connection.source)
            const target = nodes.find((node) => node.id === connection.target)
            if (!source || !target) return null
            const startX = source.position.x + 220
            const startY = source.position.y + 60
            const endX = target.position.x
            const endY = target.position.y + 60
            const dx = Math.abs(endX - startX)
            const curvature = Math.max(80, dx * 0.5)
            const path = `M ${startX} ${startY} C ${startX + curvature} ${startY} ${endX - curvature} ${endY} ${endX} ${endY}`
            return (
              <svg
                key={connection.id}
                className="pointer-events-none absolute overflow-visible"
                style={{ left: 0, top: 0 }}
              >
                <defs>
                  <marker
                    id={`arrow-${connection.id}`}
                    markerWidth="6"
                    markerHeight="6"
                    refX="6"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M0,0 L0,6 L6,3 z" fill="#475569" />
                  </marker>
                </defs>
                <path d={path} stroke="#475569" strokeWidth={2} fill="none" markerEnd={`url(#arrow-${connection.id})`} />
              </svg>
            )
          })}

          {connectionPreview && (
            <svg className="pointer-events-none absolute overflow-visible" style={{ left: 0, top: 0 }}>
              <path
                d={`M ${connectionPreview.start.x} ${connectionPreview.start.y} L ${connectionPreview.current.x} ${connectionPreview.current.y}`}
                stroke="#2563eb"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="none"
              />
            </svg>
          )}

          <div className="absolute inset-0">
            {nodes.map((node) => (
              <div
                key={node.id}
                className="absolute"
                style={{ left: node.position.x, top: node.position.y }}
              >
                <NodeView
                  node={node}
                  selected={isSelected(node.id)}
                  onPointerDown={handlePointerDownOnNode}
                  onContextMenu={handleContextMenu}
                  onStartConnection={handleStartConnection}
                  onFinishInlineEdit={commitInlineEdit}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {contextMenu && (
        <div
          className="fixed z-50 w-40 rounded-xl border border-slate-200 bg-white py-2 text-sm shadow-xl"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            onClick={() => handleContextAction('duplicate')}
            className="flex w-full items-center justify-between px-3 py-2 text-left text-slate-600 hover:bg-slate-50"
          >
            Duplicate
            <span className="text-xs text-slate-400">⌘D</span>
          </button>
          <button
            onClick={() => handleContextAction('delete')}
            className="flex w-full items-center justify-between px-3 py-2 text-left text-red-600 hover:bg-red-50"
          >
            Delete
            <span className="text-xs text-red-400">⌫</span>
          </button>
        </div>
      )}
    </div>
  )
}
