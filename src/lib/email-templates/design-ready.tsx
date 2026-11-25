import * as React from 'react'
import { Shell, P, Cta, SITE_URL } from './brand'
import type { TemplateEntry } from './registry'

interface Props { title?: string; outputType?: string; projectId?: string; kind?: string }

const DesignReady = ({ title = 'Your design', outputType, projectId, kind = 'design' }: Props) => (
  <Shell preview={`${title} is ready to view`} title={`${title} is ready`}
    footer="You're getting this because a design finished in your Awanc studio.">
    <P>Your {outputType ? `${outputType} ` : ''}{kind} has finished. The live preview and full code are waiting for you.</P>
    <Cta href={projectId ? `${SITE_URL}/p/${projectId}` : SITE_URL}>Open design</Cta>
  </Shell>
)

export const template = {
  component: DesignReady,
  subject: (d) => `${d['title'] ?? 'Your design'} is ready`,
  displayName: 'Design ready',
  previewData: { title: 'Maison Lumière storefront', outputType: 'Website', projectId: 'demo', kind: 'design' },
} satisfies TemplateEntry
