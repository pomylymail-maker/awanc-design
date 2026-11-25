import * as React from 'react'
import { Link } from '@react-email/components'
import { Shell, P, Code, c } from './brand'

interface Props { siteName: string; siteUrl: string; recipient: string; confirmationUrl: string; token?: string }

export const SignupEmail = ({ confirmationUrl, token }: Props) => (
  <Shell preview={token ? `Welcome to Awanc. Your code: ${token}` : 'Welcome to Awanc design'} title="Welcome to your studio"
    footer="This code expires shortly. If you didn't try to sign up, you can ignore this email.">
    <P>Enter this code to finish creating your account.</P>
    {token ? <Code token={token} /> : null}
    <P>Or <Link href={confirmationUrl} style={{ color: c.ink, textDecoration: 'underline' }}>confirm with one click</Link>.</P>
  </Shell>
)
export default SignupEmail
