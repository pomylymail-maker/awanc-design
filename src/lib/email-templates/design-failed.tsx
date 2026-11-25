import * as React from 'react'
import { Shell, P, Cta, SITE_URL } from './brand'
import type { TemplateEntry } from './registry'

interface Props { title?: string; outputType?: string; projectId?: string }

const DesignFailed = ({ title = 'Your design', outputType, projectId }: Props) => (
  <Shell preview={`${title} couldn't finish`} title="This one didn't finish"
    footer="You're getting this because a design stopped in your Awanc studio.">
    <P>{title}{outputType ? ` (${outputType})` : ''} ran into a problem before it was done. Open it and press Retry to try again.</P>
    <Cta href={projectId ? `${SITE_URL}/p/${projectId}` : SITE_URL}>Open and retry</Cta>
  </Shell>
)

export const template = {
  component: DesignFailed,
  subject: (d) => `${d['title'] ?? 'Your design'} didn't finish`,
  displayName: 'Design failed',
  previewData: { title: 'Ledger finance app', outputType: 'Mobile', projectId: 'demo' },
} satisfies TemplateEntry
