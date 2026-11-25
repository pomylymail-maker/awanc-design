import * as React from 'react'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'

export const SITE = 'Awanc design'
export const SITE_URL = 'https://designs.awanc.dev'

export const c = {
  ink: '#14121A', text: '#3D3A45', muted: '#8A8693', line: '#ECEAF0', tint: '#F7F6F9',
}

export function Shell({ preview, title, children, footer }: { preview: string; title: string; children: React.ReactNode; footer?: string }) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: '#ffffff', margin: 0, fontFamily: "'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif" }}>
        <Container style={{ maxWidth: '520px', margin: '0 auto', padding: '40px 28px' }}>
          <Section style={{ height: '3px', borderRadius: '3px', background: 'linear-gradient(90deg,#2B4FD8,#C2368F,#E0462F,#F08A2C,#D9A93B)', backgroundColor: '#2B4FD8' }} />
          <Text style={{ margin: '28px 0 0', fontSize: '22px', color: c.ink, letterSpacing: '-0.01em' }}>
            <span style={{ fontWeight: 600 }}>Awanc</span>{' '}
            <span style={{ fontFamily: "'Instrument Serif', Georgia, 'Times New Roman', serif", fontStyle: 'italic', fontWeight: 400 }}>design</span>
          </Text>
          <Heading style={{ margin: '36px 0 12px', fontSize: '28px', lineHeight: '1.2', fontWeight: 500, color: c.ink, letterSpacing: '-0.02em' }}>{title}</Heading>
          {children}
          <Text style={{ margin: '40px 0 0', paddingTop: '20px', borderTop: `1px solid ${c.line}`, fontSize: '12px', lineHeight: '1.6', color: c.muted }}>
            {footer ?? "If you didn't expect this email, you can safely ignore it."}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const P = ({ children }: { children: React.ReactNode }) => (
  <Text style={{ margin: '0 0 24px', fontSize: '15px', lineHeight: '1.6', color: c.text }}>{children}</Text>
)

export const Cta = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Button href={href} style={{ backgroundColor: c.ink, color: '#ffffff', fontSize: '14px', fontWeight: 500, borderRadius: '999px', padding: '14px 26px', textDecoration: 'none' }}>
    {children} →
  </Button>
)

export const Code = ({ token }: { token: string }) => (
  <Section style={{ margin: '0 0 24px', padding: '22px', borderRadius: '14px', backgroundColor: c.tint, border: `1px solid ${c.line}`, textAlign: 'center' as const }}>
    <Text style={{ margin: 0, fontFamily: "'Geist Mono', ui-monospace, Menlo, monospace", fontSize: '34px', letterSpacing: '0.32em', color: c.ink, fontWeight: 600 }}>{token}</Text>
  </Section>
)
