import * as React from 'react'
import { Shell, P, Code } from './brand'

interface Props { token: string }
export const ReauthenticationEmail = ({ token }: Props) => (
  <Shell preview={`Your Awanc verification code: ${token}`} title="Confirm it's you">
    <P>Enter this code to continue.</P>
    <Code token={token} />
  </Shell>
)
export default ReauthenticationEmail
