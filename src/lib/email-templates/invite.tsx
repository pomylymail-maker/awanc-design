import * as React from 'react'
import { Shell, P, Cta } from './brand'

interface Props { siteName: string; siteUrl: string; confirmationUrl: string }
export const InviteEmail = ({ confirmationUrl }: Props) => (
  <Shell preview="You've been invited to Awanc design" title="You're invited">
    <P>You've been invited to Awanc design, where exceptional interfaces start with a single idea.</P>
    <Cta href={confirmationUrl}>Accept invitation</Cta>
  </Shell>
)
export default InviteEmail
