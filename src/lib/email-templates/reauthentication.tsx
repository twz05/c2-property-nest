import * as React from 'react'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your verification code</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Confirm reauthentication</Heading>
        <Text style={text}>Use the code below to confirm your identity:</Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={footer}>
          This code will expire shortly. If you didn't request this, you can
          safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail

const main = { backgroundColor: '#f6f5f2', fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", padding: '32px 0' }
const container = {
  padding: '32px 36px',
  maxWidth: '560px',
  backgroundColor: '#ffffff',
  borderRadius: '14px',
  borderTop: '4px solid #c9a227',
}
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#12233f',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: '#4a5568',
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const codeStyle = {
  fontFamily: 'Courier, monospace',
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#12233f',
  margin: '0 0 30px',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
