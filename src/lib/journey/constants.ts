import { JourneyNodeType, JourneyTemplate } from './types'

export const NODE_TYPE_CONFIG: Record<JourneyNodeType, { label: string; color: string; icon: string }> = {
  traffic: { label: 'Traffic Source', color: '#cce4ff', icon: '📣' },
  lead_action: { label: 'Lead Action', color: '#ffe3cc', icon: '📝' },
  sales: { label: 'Sales Step', color: '#e0ffd6', icon: '💼' },
  crm: { label: 'CRM', color: '#fce8ff', icon: '📊' },
  followup: { label: 'Follow-up', color: '#f5f5f5', icon: '🔄' },
  custom: { label: 'Custom', color: '#ffffff', icon: '🧩' },
}

export const SIDEBAR_SECTIONS: Array<{
  title: string
  type: JourneyNodeType
  items: string[]
}> = [
  {
    title: 'Traffic Sources',
    type: 'traffic',
    items: ['LinkedIn Ad', 'Google Search', 'Newsletter', 'Referral', 'Organic Social', 'Cold Outreach'],
  },
  {
    title: 'Lead Actions',
    type: 'lead_action',
    items: ['Download Lead Magnet', 'Newsletter Signup', 'Visit Website', 'Book Call'],
  },
  {
    title: 'Sales Steps',
    type: 'sales',
    items: ['Discovery Call', 'Demo', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'],
  },
  {
    title: 'CRM',
    type: 'crm',
    items: ['MQL', 'SQL', 'Opportunity', 'Pipeline Stage'],
  },
  {
    title: 'Follow-ups',
    type: 'followup',
    items: ['Email Sequence', 'Retargeting Ad', 'Reminder', 'User Intent Trigger'],
  },
]

export const JOURNEY_TEMPLATES: JourneyTemplate[] = [
  {
    name: 'B2B SaaS',
    nodes: ['LinkedIn Ad', 'Newsletter Signup', 'Visit Website', 'Book Demo', 'Discovery Call', 'Demo', 'Proposal', 'Closed Won'],
  },
  {
    name: 'Agency',
    nodes: ['LinkedIn Content', 'DM Outreach', 'Lead Magnet', 'Qualification Call', 'Offer Call', 'Kickoff'],
  },
]

export const NODE_ANALYSIS_PROMPT =
  'Analyse this marketing or sales funnel step. Return insights on its target audience, relevance, clarity, likely performance, and give actionable optimization advice.'

export const JOURNEY_ANALYSIS_PROMPT =
  'Analyse the entire customer journey. Identify weak spots, missing steps, unclear transitions, messaging gaps, and recommend specific improvements aligned with B2B funnels.'
