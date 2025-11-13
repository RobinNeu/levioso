export type JourneyNodeType =
  | 'traffic'
  | 'lead_action'
  | 'sales'
  | 'crm'
  | 'followup'
  | 'custom'

export interface JourneyNode {
  id: string
  type: JourneyNodeType
  label: string
  description: string
  position: {
    x: number
    y: number
  }
  targetAudience?: string
  painPoints?: string
  funnelStage?: string
}

export interface JourneyConnection {
  id: string
  source: string
  target: string
}

export interface JourneySnapshot {
  nodes: JourneyNode[]
  connections: JourneyConnection[]
}

export interface JourneyTemplate {
  name: string
  nodes: string[]
}

export interface JourneyData {
  nodes: JourneyNode[]
  connections: JourneyConnection[]
}
