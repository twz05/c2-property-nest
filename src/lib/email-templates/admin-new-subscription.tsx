import React from 'react'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  planName?: string
  amount?: string
  interval?: string
  customerName?: string
  customerEmail?: string
  status?: string
  url?: string
}

const Email = ({
  planName = 'Membership',
  amount = 'Not provided',
  interval = 'month',
  customerName = 'Unknown',
  customerEmail = 'Unknown',
  status = 'active',
  url = 'https://www.c2propertyconnect.co.uk',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New subscription: ${planName}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brand}>C2 PROPERTY CONNECT</Text>
        </Section>
        <Heading style={heading}>New subscription</Heading>
        <Text style={text}>Someone has just subscribed to a paid plan.</Text>
        <Section style={card}>
          <Text style={row}><strong>Plan:</strong> {planName}</Text>
          <Text style={row}><strong>Amount:</strong> {amount} / {interval}</Text>
          <Text style={row}><strong>Status:</strong> {status}</Text>
          <Text style={row}><strong>Member:</strong> {customerName} ({customerEmail})</Text>
        </Section>
        <Button href={url} style={button}>Open admin</Button>
        <Hr style={hr} />
        <Text style={footer}>Sent automatically by C2 Property Connect.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `New subscription: ${data['planName'] ?? 'membership'}`,
  displayName: 'Admin — new subscription',
  to: 'contact@c2propertyconnect.co.uk',
  previewData: {
    planName: 'Unlimited Listings',
    amount: '£89.99',
    interval: 'month',
    customerName: 'Jane Smith',
    customerEmail: 'jane@example.com',
    status: 'active',
    url: 'https://www.c2propertyconnect.co.uk/dashboard/admin',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const header = { borderBottom: '2px solid #C9A24A', paddingBottom: '12px', marginBottom: '20px' }
const brand = { color: '#0B1F3A', fontSize: '13px', letterSpacing: '2px', fontWeight: 700, margin: 0 }
const heading = { color: '#0B1F3A', fontSize: '22px', margin: '0 0 8px' }
const text = { color: '#33415C', fontSize: '15px', lineHeight: '22px' }
const card = { backgroundColor: '#F6F8FB', borderRadius: '8px', padding: '16px', margin: '16px 0' }
const row = { color: '#0B1F3A', fontSize: '14px', margin: '4px 0' }
const button = {
  backgroundColor: '#0B1F3A',
  color: '#ffffff',
  borderRadius: '999px',
  padding: '12px 24px',
  fontSize: '14px',
  fontWeight: 600,
  textDecoration: 'none',
}
const hr = { borderColor: '#E3E8EF', margin: '24px 0 12px' }
const footer = { color: '#7A8699', fontSize: '12px' }
