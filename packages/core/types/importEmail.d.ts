import type { DesignSystem, EmailDocument } from './index.js'
export function importMjml(mjml: string, options?: { name?: string; subject?: string; preheader?: string }): Promise<{ designSystem: DesignSystem; document: EmailDocument; problems: Array<{ component: string; message: string }> }>
export type ImportReport = { warnings: string[]; importedBlocks: number; imagesToReplace: number; trackingImagesRemoved: number; linksRemoved: number;[key: string]: unknown }
/** Throws OwnEmailError. */
export function importHtml(html: string, designSystem: DesignSystem, options?: { name?: string; subject?: string; preheader?: string; keepImage?: (src: string) => string | null }): { name: string; document: EmailDocument; report: ImportReport }
export class OwnEmailError extends Error { constructor(status: number, message: string); status: number }
