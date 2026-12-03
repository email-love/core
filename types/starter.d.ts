import type { DesignSystem, EmailDocument } from './index.js'
export const STARTER_ASSET_BASE: string
export function starterDesignSystem(options?: { assetBase?: string }): DesignSystem & { name: string }
export function starterEmails(options?: { assetBase?: string }): Array<{ name: string; document: EmailDocument }>
