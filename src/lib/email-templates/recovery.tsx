import * as React from 'react'
import { Shell, P, Cta } from './brand'

interface Props { siteName: string; confirmationUrl: string }
export const RecoveryEmail = ({ confirmationUrl }: Props) => (
  <Shell preview="Reset your Awanc access" title="Reset your access">
    <P>Use the button below to get back into your studio.</P>
    <Cta href={confirmationUrl}>Continue</Cta>
  </Shell>
)
export default RecoveryEmail
