import { JourneyConnection, JourneyData, JourneyNode, JourneySnapshot } from './types'

export const GRID_SIZE = 16

export function createNodeId(prefix = 'node'): string {
  const random = Math.random().toString(36).slice(2, 8)
  return `${prefix}-${Date.now().toString(36)}-${random}`
}

export function createConnectionId(source: string, target: string): string {
  const random = Math.random().toString(36).slice(2, 6)
  return `conn-${source}-${target}-${random}`
}

export function snapToGrid(value: number): number {
  return Math.round(value / GRID_SIZE) * GRID_SIZE
}

export function cloneSnapshot(snapshot: JourneySnapshot): JourneySnapshot {
  return {
    nodes: snapshot.nodes.map((node) => ({ ...node, position: { ...node.position } })),
    connections: snapshot.connections.map((connection) => ({ ...connection })),
  }
}

export function createSnapshot(nodes: JourneyNode[], connections: JourneyConnection[]): JourneySnapshot {
  return cloneSnapshot({ nodes, connections })
}

export function hasCycle(connections: JourneyConnection[]): boolean {
  const adjacency = new Map<string, string[]>()
  for (const connection of connections) {
    if (!adjacency.has(connection.source)) {
      adjacency.set(connection.source, [])
    }
    adjacency.get(connection.source)!.push(connection.target)
  }

  const visited = new Set<string>()
  const stack = new Set<string>()

  const visit = (nodeId: string): boolean => {
    if (stack.has(nodeId)) return true
    if (visited.has(nodeId)) return false

    visited.add(nodeId)
    stack.add(nodeId)

    const neighbours = adjacency.get(nodeId) ?? []
    for (const neighbour of neighbours) {
      if (visit(neighbour)) {
        return true
      }
    }

    stack.delete(nodeId)
    return false
  }

  for (const [nodeId] of adjacency) {
    if (visit(nodeId)) {
      return true
    }
  }

  return false
}

export function saveJourneyToStorage(data: JourneyData) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem('sellerate-journey', JSON.stringify(data))
}

export function loadJourneyFromStorage(): JourneyData | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem('sellerate-journey')
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as JourneyData
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.connections)) {
      return null
    }
    return parsed
  } catch (error) {
    console.error('Failed to parse journey data from storage', error)
    return null
  }
}

export function serializeJourney(nodes: JourneyNode[], connections: JourneyConnection[]): string {
  return JSON.stringify({ nodes, connections }, null, 2)
}
