import * as React from 'react'
import { Link } from '@react-email/components'
import { Shell, P, Code, c } from './brand'

interface Props { siteName: string; confirmationUrl: string; token?: string }

export const MagicLinkEmail = ({ confirmationUrl, token }: Props) => (
  <Shell preview={token ? `Your Awanc sign-in code: ${token}` : 'Your Awanc sign-in link'} title="Your sign-in code"
    footer="This code expires shortly. If you didn't try to sign in, you can ignore this email.">
    <P>Enter this code on the sign-in page to open your studio.</P>
    {token ? <Code token={token} /> : null}
    <P>Or <Link href={confirmationUrl} style={{ color: c.ink, textDecoration: 'underline' }}>sign in with one click</Link>.</P>
  </Shell>
)
export default MagicLinkEmail
