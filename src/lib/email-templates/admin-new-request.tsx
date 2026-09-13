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
  headline?: string
  transaction?: string
  location?: string
  propertyType?: string
  requirements?: string
  budget?: string
  details?: string
  memberName?: string
  memberEmail?: string
  url?: string
}

const Email = ({
  headline = 'New property request',
  transaction = 'sale',
  location = 'Not provided',
  propertyType = 'Any',
  requirements = 'Not provided',
  budget = 'Not provided',
  details = '',
  memberName = 'Unknown',
  memberEmail = 'Unknown',
  url = 'https://www.c2propertyconnect.co.uk/wanted',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New wanted request: ${headline}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brand}>C2 PROPERTY CONNECT</Text>
        </Section>
        <Heading style={heading}>New wanted request posted</Heading>
        <Text style={text}>
          A member has posted what they are looking for. It is now live on the Wanted board.
        </Text>
        <Section style={card}>
          <Text style={row}><strong>Requirement:</strong> {headline}</Text>
          <Text style={row}><strong>Buying or leasing:</strong> {transaction}</Text>
          <Text style={row}><strong>Areas:</strong> {location}</Text>
          <Text style={row}><strong>Property type:</strong> {propertyType}</Text>
          <Text style={row}><strong>Size:</strong> {requirements}</Text>
          <Text style={row}><strong>Budget:</strong> {budget}</Text>
          <Text style={row}><strong>Posted by:</strong> {memberName} ({memberEmail})</Text>
          {details ? <Text style={row}><strong>Notes:</strong> {details}</Text> : null}
        </Section>
        <Button href={url} style={button}>View the Wanted board</Button>
        <Hr style={hr} />
        <Text style={footer}>Sent automatically by C2 Property Connect.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `New wanted request: ${data['headline'] ?? 'Property request'}`,
  displayName: 'Admin — new wanted request',
  to: 'contact@c2propertyconnect.co.uk',
  previewData: {
    headline: '6-bed C2 home wanted in the North West',
    transaction: 'lease',
    location: 'Manchester, Bolton, Wigan',
    propertyType: 'Detached house',
    requirements: 'From 6 bedrooms · capacity 4+',
    budget: 'Up to £4,000 pcm',
    details: 'Vacant possession preferred, ready within three months.',
    memberName: 'Jane Smith',
    memberEmail: 'jane@example.com',
    url: 'https://www.c2propertyconnect.co.uk/wanted',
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
