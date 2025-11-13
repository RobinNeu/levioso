'use client'

import { useMemo, useState } from 'react'
import {
  JOURNEY_ANALYSIS_PROMPT,
  NODE_ANALYSIS_PROMPT,
} from '@/lib/journey/constants'
import { useJourney, useSelectedNode } from '@/lib/journey/JourneyProvider'

const AI_ACTION_LABELS: Record<string, string> = {
  analyse_relevance: 'Analyse Relevance',
  suggest_improvements: 'Suggest Improvements',
  suggest_targeting: 'Suggest Targeting',
  highlight_bottlenecks: 'Highlight Bottlenecks',
  full_journey_review: 'Full Journey Review',
  target_audience_alignment: 'Target Audience Alignment',
  conversion_optimization: 'Conversion Optimisation',
  messaging_feedback: 'Messaging Feedback',
  bottleneck_detection: 'Bottleneck Detection',
}

type AiPanelProps = {
  onJourneyAnalyse: () => Promise<string> | string
}

function simulateAiResponse(prompt: string, context: Record<string, unknown>): Promise<string> {
  return new Promise((resolve) => {
    const summary = Object.entries(context)
      .filter(([, value]) => Boolean(value))
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n')
    setTimeout(() => {
      resolve(`🔍 AI insights based on prompt:\n${prompt}\n\n${summary || 'No additional context provided.'}`)
    }, 750)
  })
}

export default function AiPanel({ onJourneyAnalyse }: AiPanelProps) {
  const selectedNode = useSelectedNode()
  const { updateNode, captureHistory, nodes, connections } = useJourney()
  const [nodeAnalysis, setNodeAnalysis] = useState('Select a journey step to see AI insights.')
  const [journeyAnalysis, setJourneyAnalysis] = useState(
    'Trigger an AI journey audit to identify strengths, gaps, and optimisation opportunities.'
  )
  const [loadingAction, setLoadingAction] = useState<string | null>(null)

  const nodeContext = useMemo(() => {
    if (!selectedNode) return null
    return {
      step_name: selectedNode.label,
      description: selectedNode.description,
      target_audience: selectedNode.targetAudience,
      pain_points: selectedNode.painPoints,
      funnel_stage: selectedNode.funnelStage,
    }
  }, [selectedNode])

  const journeyContext = useMemo(
    () => ({
      node_count: nodes.length,
      connection_count: connections.length,
      stages: nodes.map((node) => node.label).join(' → '),
    }),
    [connections.length, nodes],
  )

  const handleNodeAction = async (action: string) => {
    if (!nodeContext) return
    setLoadingAction(action)
    const response = await simulateAiResponse(NODE_ANALYSIS_PROMPT, {
      action,
      ...nodeContext,
    })
    setNodeAnalysis(response)
    setLoadingAction(null)
  }

  const handleJourneyAction = async (action: string) => {
    setLoadingAction(action)
    const response = await simulateAiResponse(JOURNEY_ANALYSIS_PROMPT, {
      action,
      ...journeyContext,
    })
    setJourneyAnalysis(response)
    setLoadingAction(null)
  }

  const handleJourneyAudit = async () => {
    setLoadingAction('journey_audit')
    const result = await onJourneyAnalyse()
    if (typeof result === 'string') {
      setJourneyAnalysis(result)
    }
    setLoadingAction(null)
  }

  const handleFieldChange = (
    field: 'label' | 'description' | 'targetAudience' | 'painPoints' | 'funnelStage',
    value: string,
  ) => {
    if (!selectedNode) return
    captureHistory()
    updateNode(selectedNode.id, { [field]: value })
  }

  return (
    <aside className="w-[350px] shrink-0 border-l border-slate-200 bg-white/85 backdrop-blur-sm">
      <div className="flex h-full flex-col divide-y divide-slate-200">
        <section className="flex-1 space-y-4 overflow-y-auto p-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AI Analysis for Selected Step</h2>
            <p className="text-sm text-slate-500">
              Surface insights, positioning advice, and optimisation ideas for the current touchpoint.
            </p>
          </div>

          {selectedNode ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Step name</label>
                <input
                  value={selectedNode.label}
                  onChange={(event) => handleFieldChange('label', event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</label>
                <textarea
                  value={selectedNode.description}
                  onChange={(event) => handleFieldChange('description', event.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Target audience</label>
                <input
                  value={selectedNode.targetAudience ?? ''}
                  onChange={(event) => handleFieldChange('targetAudience', event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pain points</label>
                <textarea
                  value={selectedNode.painPoints ?? ''}
                  onChange={(event) => handleFieldChange('painPoints', event.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Funnel stage</label>
                <input
                  value={selectedNode.funnelStage ?? ''}
                  onChange={(event) => handleFieldChange('funnelStage', event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {['analyse_relevance', 'suggest_improvements', 'suggest_targeting', 'highlight_bottlenecks'].map((action) => (
                  <button
                    key={action}
                    onClick={() => handleNodeAction(action)}
                    disabled={loadingAction === action}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition enabled:hover:border-primary enabled:hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loadingAction === action ? 'Thinking…' : AI_ACTION_LABELS[action]}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-600 whitespace-pre-wrap">
                {nodeAnalysis}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-slate-600">
              Select a node on the canvas to edit its details and request AI guidance.
            </div>
          )}
        </section>

        <section className="space-y-4 p-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AI Journey Audit</h2>
            <p className="text-sm text-slate-500">
              Summarise strengths, weaknesses, gaps, and opportunities across the whole journey.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-medium">
            {[
              'full_journey_review',
              'target_audience_alignment',
              'conversion_optimization',
              'messaging_feedback',
              'bottleneck_detection',
            ].map((action) => (
              <button
                key={action}
                onClick={() => handleJourneyAction(action)}
                disabled={loadingAction === action}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-600 transition enabled:hover:border-primary enabled:hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingAction === action ? 'Analysing…' : AI_ACTION_LABELS[action]}
              </button>
            ))}
          </div>

          <button
            onClick={handleJourneyAudit}
            disabled={loadingAction === 'journey_audit'}
            className="w-full rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingAction === 'journey_audit' ? 'Requesting AI…' : 'Generate Full AI Audit'}
          </button>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-600 whitespace-pre-wrap">
            {journeyAnalysis}
          </div>
        </section>
      </div>
    </aside>
  )
}
