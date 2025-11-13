'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { JourneyConnection, JourneyData, JourneyNode, JourneySnapshot } from './types'
import {
  createConnectionId,
  createNodeId,
  createSnapshot,
  hasCycle,
  saveJourneyToStorage,
  loadJourneyFromStorage,
} from './utils'
import { NODE_TYPE_CONFIG, JOURNEY_TEMPLATES } from './constants'

type ViewportState = {
  x: number
  y: number
  scale: number
}

type JourneyState = {
  nodes: JourneyNode[]
  connections: JourneyConnection[]
  selectedNodeIds: string[]
  viewport: ViewportState
  cycleWarning: string | null
  history: JourneySnapshot[]
  future: JourneySnapshot[]
}

type JourneyAction =
  | { type: 'ADD_NODE'; node: JourneyNode }
  | { type: 'UPDATE_NODE'; id: string; changes: Partial<JourneyNode> }
  | {
      type: 'MOVE_NODES'
      updates: Array<{ id: string; position: { x: number; y: number } }>
    }
  | { type: 'REMOVE_NODE'; id: string }
  | { type: 'SET_SELECTED_NODES'; ids: string[] }
  | { type: 'TOGGLE_NODE_SELECTION'; id: string }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'ADD_CONNECTION'; connection: JourneyConnection }
  | { type: 'REMOVE_CONNECTION'; id: string }
  | { type: 'LOAD_JOURNEY'; snapshot: JourneySnapshot }
  | { type: 'CAPTURE_HISTORY' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'SET_VIEWPORT'; viewport: ViewportState }
  | { type: 'SET_CYCLE_WARNING'; warning: string | null }
  | { type: 'DUPLICATE_SELECTED' }

const initialState: JourneyState = {
  nodes: [],
  connections: [],
  selectedNodeIds: [],
  viewport: { x: 0, y: 0, scale: 1 },
  cycleWarning: null,
  history: [],
  future: [],
}

const HISTORY_LIMIT = 40

function recalculateCycleWarning(connections: JourneyConnection[]): string | null {
  if (connections.length === 0) return null
  return hasCycle(connections) ? 'Cycle detected in current journey connections' : null
}

function reducer(state: JourneyState, action: JourneyAction): JourneyState {
  switch (action.type) {
    case 'CAPTURE_HISTORY': {
      const snapshot = createSnapshot(state.nodes, state.connections)
      const history = [...state.history, snapshot]
      if (history.length > HISTORY_LIMIT) {
        history.shift()
      }
      return { ...state, history, future: [] }
    }
    case 'ADD_NODE': {
      const nodes = [...state.nodes, action.node]
      return {
        ...state,
        nodes,
        selectedNodeIds: [action.node.id],
      }
    }
    case 'UPDATE_NODE': {
      const nodes = state.nodes.map((node) =>
        node.id === action.id ? { ...node, ...action.changes } : node,
      )
      return {
        ...state,
        nodes,
      }
    }
    case 'MOVE_NODES': {
      if (action.updates.length === 0) return state
      const updatesMap = new Map(action.updates.map((update) => [update.id, update.position]))
      const nodes = state.nodes.map((node) =>
        updatesMap.has(node.id)
          ? {
              ...node,
              position: updatesMap.get(node.id)!,
            }
          : node,
      )
      return { ...state, nodes }
    }
    case 'REMOVE_NODE': {
      const nodes = state.nodes.filter((node) => node.id !== action.id)
      const connections = state.connections.filter(
        (connection) => connection.source !== action.id && connection.target !== action.id,
      )
      return {
        ...state,
        nodes,
        connections,
        selectedNodeIds: state.selectedNodeIds.filter((id) => id !== action.id),
        cycleWarning: recalculateCycleWarning(connections),
      }
    }
    case 'SET_SELECTED_NODES': {
      const uniqueIds = Array.from(new Set(action.ids))
      return { ...state, selectedNodeIds: uniqueIds }
    }
    case 'TOGGLE_NODE_SELECTION': {
      const selected = new Set(state.selectedNodeIds)
      if (selected.has(action.id)) {
        selected.delete(action.id)
      } else {
        selected.add(action.id)
      }
      return { ...state, selectedNodeIds: Array.from(selected) }
    }
    case 'CLEAR_SELECTION': {
      return { ...state, selectedNodeIds: [] }
    }
    case 'ADD_CONNECTION': {
      const exists = state.connections.some(
        (connection) =>
          connection.source === action.connection.source &&
          connection.target === action.connection.target,
      )
      if (exists) return state
      const connections = [...state.connections, action.connection]
      return {
        ...state,
        connections,
        cycleWarning: recalculateCycleWarning(connections),
      }
    }
    case 'REMOVE_CONNECTION': {
      const connections = state.connections.filter((connection) => connection.id !== action.id)
      return {
        ...state,
        connections,
        cycleWarning: recalculateCycleWarning(connections),
      }
    }
    case 'LOAD_JOURNEY': {
      const { snapshot } = action
      return {
        ...state,
        nodes: snapshot.nodes,
        connections: snapshot.connections,
        selectedNodeIds: [],
        cycleWarning: recalculateCycleWarning(snapshot.connections),
      }
    }
    case 'UNDO': {
      if (state.history.length === 0) return state
      const previous = state.history[state.history.length - 1]
      const history = state.history.slice(0, -1)
      const futureSnapshot = createSnapshot(state.nodes, state.connections)
      const future = [...state.future, futureSnapshot]
      return {
        ...state,
        nodes: previous.nodes,
        connections: previous.connections,
        history,
        future,
        selectedNodeIds: [],
        cycleWarning: recalculateCycleWarning(previous.connections),
      }
    }
    case 'REDO': {
      if (state.future.length === 0) return state
      const nextSnapshot = state.future[state.future.length - 1]
      const future = state.future.slice(0, -1)
      const history = [...state.history, createSnapshot(state.nodes, state.connections)]
      if (history.length > HISTORY_LIMIT) {
        history.shift()
      }
      return {
        ...state,
        nodes: nextSnapshot.nodes,
        connections: nextSnapshot.connections,
        history,
        future,
        selectedNodeIds: [],
        cycleWarning: recalculateCycleWarning(nextSnapshot.connections),
      }
    }
    case 'SET_VIEWPORT': {
      return { ...state, viewport: action.viewport }
    }
    case 'SET_CYCLE_WARNING': {
      return { ...state, cycleWarning: action.warning }
    }
    case 'DUPLICATE_SELECTED': {
      if (state.selectedNodeIds.length === 0) return state
      const offset = 40
      const selectedSet = new Set(state.selectedNodeIds)
      const duplicates: JourneyNode[] = []
      for (const node of state.nodes) {
        if (selectedSet.has(node.id)) {
          const duplicate: JourneyNode = {
            ...node,
            id: createNodeId('node'),
            label: `${node.label} (Copy)`,
            position: {
              x: node.position.x + offset,
              y: node.position.y + offset,
            },
          }
          duplicates.push(duplicate)
        }
      }
      if (duplicates.length === 0) return state
      const nodes = [...state.nodes, ...duplicates]
      return {
        ...state,
        nodes,
        selectedNodeIds: duplicates.map((duplicate) => duplicate.id),
      }
    }
    default:
      return state
  }
}

type JourneyContextValue = JourneyState & {
  addNode: (node: Omit<JourneyNode, 'id'>) => JourneyNode
  updateNode: (id: string, changes: Partial<JourneyNode>) => void
  moveNodes: (updates: Array<{ id: string; position: { x: number; y: number } }>) => void
  removeNode: (id: string) => void
  addConnection: (source: string, target: string) => void
  removeConnection: (id: string) => void
  selectExclusive: (id: string) => void
  toggleSelection: (id: string) => void
  setSelection: (ids: string[]) => void
  clearSelection: () => void
  captureHistory: () => void
  undo: () => void
  redo: () => void
  setViewport: (viewport: ViewportState) => void
  duplicateSelected: () => void
  loadJourney: (data: JourneyData) => void
  saveJourney: () => JourneyData
  applyTemplate: (templateName: string) => void
}

const JourneyContext = createContext<JourneyContextValue | undefined>(undefined)

export function JourneyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const captureHistory = useCallback(() => {
    dispatch({ type: 'CAPTURE_HISTORY' })
  }, [])

  const addNode = useCallback(
    (nodeInput: Omit<JourneyNode, 'id'>) => {
      const node: JourneyNode = {
        ...nodeInput,
        id: createNodeId('node'),
      }
      dispatch({ type: 'ADD_NODE', node })
      return node
    },
    [],
  )

  const updateNode = useCallback((id: string, changes: Partial<JourneyNode>) => {
    dispatch({ type: 'UPDATE_NODE', id, changes })
  }, [])

  const moveNodes = useCallback(
    (updates: Array<{ id: string; position: { x: number; y: number } }>) => {
      if (updates.length === 0) return
      dispatch({ type: 'MOVE_NODES', updates })
    },
    [],
  )

  const removeNode = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_NODE', id })
  }, [])

  const addConnection = useCallback((source: string, target: string) => {
    const connection: JourneyConnection = {
      id: createConnectionId(source, target),
      source,
      target,
    }
    dispatch({ type: 'ADD_CONNECTION', connection })
  }, [])

  const removeConnection = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_CONNECTION', id })
  }, [])

  const selectExclusive = useCallback((id: string) => {
    dispatch({ type: 'SET_SELECTED_NODES', ids: [id] })
  }, [])

  const toggleSelection = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_NODE_SELECTION', id })
  }, [])

  const setSelection = useCallback((ids: string[]) => {
    dispatch({ type: 'SET_SELECTED_NODES', ids })
  }, [])

  const clearSelection = useCallback(() => {
    dispatch({ type: 'CLEAR_SELECTION' })
  }, [])

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' })
  }, [])

  const redo = useCallback(() => {
    dispatch({ type: 'REDO' })
  }, [])

  const setViewport = useCallback((viewport: ViewportState) => {
    dispatch({ type: 'SET_VIEWPORT', viewport })
  }, [])

  const duplicateSelected = useCallback(() => {
    dispatch({ type: 'DUPLICATE_SELECTED' })
  }, [])

  const loadJourney = useCallback((data: JourneyData) => {
    dispatch({ type: 'CAPTURE_HISTORY' })
    const snapshot = createSnapshot(data.nodes, data.connections)
    dispatch({ type: 'LOAD_JOURNEY', snapshot })
  }, [])

  const saveJourney = useCallback((): JourneyData => {
    const data: JourneyData = {
      nodes: state.nodes,
      connections: state.connections,
    }
    saveJourneyToStorage(data)
    return data
  }, [state.connections, state.nodes])

  const applyTemplate = useCallback(
    (templateName: string) => {
      const template = JOURNEY_TEMPLATES.find((item) => item.name === templateName)
      if (!template) return

      const nodes: JourneyNode[] = template.nodes.map((label, index) => {
        const inferredType = (
          (Object.keys(NODE_TYPE_CONFIG) as JourneyNode['type'][]).find((typeKey) => {
            const config = NODE_TYPE_CONFIG[typeKey]
            return label.toLowerCase().includes(config.label.split(' ')[0].toLowerCase())
          }) ?? 'custom'
        )
        return {
          id: createNodeId('node'),
          label,
          description: '',
          type: inferredType,
          position: { x: index * 220, y: index % 2 === 0 ? 120 : 320 },
          targetAudience: '',
          painPoints: '',
          funnelStage: '',
        }
      })

      const connections: JourneyConnection[] = nodes.slice(0, -1).map((node, index) => ({
        id: createConnectionId(node.id, nodes[index + 1].id),
        source: node.id,
        target: nodes[index + 1].id,
      }))

      const snapshot = createSnapshot(nodes, connections)
      dispatch({ type: 'CAPTURE_HISTORY' })
      dispatch({ type: 'LOAD_JOURNEY', snapshot })
    },
    [],
  )

  const value = useMemo<JourneyContextValue>(
    () => ({
      ...state,
      addNode,
      updateNode,
      moveNodes,
      removeNode,
      addConnection,
      removeConnection,
      selectExclusive,
      toggleSelection,
      setSelection,
      clearSelection,
      captureHistory,
      undo,
      redo,
      setViewport,
      duplicateSelected,
      loadJourney,
      saveJourney,
      applyTemplate,
    }),
    [
      state,
      addNode,
      updateNode,
      moveNodes,
      removeNode,
      addConnection,
      removeConnection,
      selectExclusive,
      toggleSelection,
      setSelection,
      clearSelection,
      captureHistory,
      undo,
      redo,
      setViewport,
      duplicateSelected,
      loadJourney,
      saveJourney,
      applyTemplate,
    ],
  )

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>
}

export function useJourney() {
  const context = useContext(JourneyContext)
  if (!context) {
    throw new Error('useJourney must be used within a JourneyProvider')
  }
  return context
}

export function useSelectedNode(): JourneyNode | null {
  const { nodes, selectedNodeIds } = useJourney()
  if (selectedNodeIds.length === 0) return null
  const selectedId = selectedNodeIds[selectedNodeIds.length - 1]
  return nodes.find((node) => node.id === selectedId) ?? null
}

export function useJourneyFromStorage() {
  const { loadJourney } = useJourney()
  const load = useCallback(() => {
    const data = loadJourneyFromStorage()
    if (data) {
      loadJourney(data)
    }
  }, [loadJourney])
  return load
}
