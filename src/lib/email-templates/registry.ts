import type { ComponentType } from 'react'
import { template as adminNewListing } from './admin-new-listing'
import { template as adminNewRequest } from './admin-new-request'
import { template as adminNewSubscription } from './admin-new-subscription'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'admin-new-listing': adminNewListing,
  'admin-new-request': adminNewRequest,
  'admin-new-subscription': adminNewSubscription,
}
