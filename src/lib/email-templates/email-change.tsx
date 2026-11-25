import * as React from 'react'
import { Shell, P, Cta } from './brand'

interface Props { siteName: string; oldEmail: string; email: string; newEmail: string; confirmationUrl: string }
export const EmailChangeEmail = ({ oldEmail, email, newEmail, confirmationUrl }: Props) => (
  <Shell preview="Confirm your new email" title="Confirm your new email">
    <P>You asked to change your Awanc email from {oldEmail || email} to {newEmail}.</P>
    <Cta href={confirmationUrl}>Confirm change</Cta>
  </Shell>
)
export default EmailChangeEmail
