// Email Love Core's types. The code is JavaScript; backend/utils/emailLoveCore.test.js holds these to what it exports.

export type FieldType = 'text' | 'rich_text' | 'link' | 'image' | 'select' | 'color' | 'boolean' | 'number' | 'list' | 'code'
export type Field = {
  key: string; type: FieldType; label: string
  default?: unknown; required?: boolean; required_if?: string; visible_if?: unknown; group?: string; hint?: string
  optional?: 'on' | 'off' | false
  max_length?: number; min?: number; max?: number; min_items?: number; max_items?: number
  options?: Array<string | { value: string; label?: string }>; item_fields?: Field[]
}
export type Component = {
  key: string; name: string; template: string; fields: Field[]
  version?: number; category?: string; zone?: string; description?: string; editing?: { locked?: boolean;[key: string]: unknown }
  [key: string]: unknown
}
export type Tokens = Record<string, any>
export type DesignSystem = { name?: string; tokens: Tokens; components: Component[] }
/** A design system ready to render with (createDesignSystem). */
export type ResolvedDesignSystem = { tokens: Tokens; components: Component[]; resolve(key: string, version?: number | string): Component | null }

export type Block = { id: string; component: string; version: number; fields: Record<string, unknown>;[key: string]: unknown }
export type EmailDocument = { subject: string; preheader: string; blocks: Block[]; lang?: string; dir?: 'ltr' | 'rtl' | 'auto';[key: string]: unknown }
export type Problem = { block?: string | null; field?: string; message: string; code?: string }
export type Operation = Record<string, any>

export type RenderResult = { ok: boolean; html?: string; mjml?: string; errors: Problem[]; warnings: Problem[]; mjmlErrors?: unknown[]; fieldMap?: Record<string, unknown>;[key: string]: unknown }
export type RenderOptions = { mode?: 'export' | 'preview'; annotate?: boolean; placeholders?: boolean; logic?: 'keep' | 'default';
  /** Where the starter's pictures and the carousel/accordion icons are served. Default https://app.emaillove.com. */
  assetBase?: string;[key: string]: unknown }
export function renderEmail(designSystem: DesignSystem | ResolvedDesignSystem, document: EmailDocument, options?: RenderOptions): Promise<RenderResult>

export function createDesignSystem(designSystem: DesignSystem, pinned?: Record<string, Partial<Component>>): ResolvedDesignSystem

export class DocumentError extends Error { constructor(status: number, message: string); status: number }
/** Throws DocumentError (status 422). */
export function cleanDocument(document: unknown): EmailDocument

export type PreviewResult = RenderResult & { forceLight: boolean; checks?: unknown[]; teamChecks?: unknown }
export function renderPreview(options: { ds: DesignSystem; pinned?: Record<string, Partial<Component>>; document: EmailDocument; appearance?: 'light' | 'dark'; forceLight?: boolean; checkContext?: Record<string, unknown> | null }): Promise<PreviewResult>

export function documentOps(saved: EmailDocument, draft: EmailDocument): Operation[]
export function applyDocumentOps(saved: EmailDocument, operations: Operation[]): { document: EmailDocument;[key: string]: unknown }
export function cleanLiveOps(...args: any[]): any

export function newBlockId(): string
export function newBlock(component: Component, id?: string): Block
export function insertBlock(document: EmailDocument, block: Block, index?: number | null): EmailDocument
export function moveBlock(document: EmailDocument, id: string, delta: number): EmailDocument
export function moveBlockTo(document: EmailDocument, id: string, index: number): EmailDocument
export function duplicateBlock(document: EmailDocument, id: string, copyId?: string): EmailDocument
export function removeBlock(document: EmailDocument, id: string): EmailDocument
export function setBlockFields(document: EmailDocument, id: string, fields: Record<string, unknown>): EmailDocument
export function setMeta(document: EmailDocument, meta?: { subject?: string; preheader?: string }): EmailDocument

export type Editor = {
  readonly document: EmailDocument; readonly selected: string | null; readonly canUndo: boolean; readonly canRedo: boolean
  apply(change: (document: EmailDocument) => EmailDocument, key?: string | null): EmailDocument
  select(id: string | null): void
  insert(component: Component, index?: number | null, id?: string): string
  move(id: string, delta: number): EmailDocument
  moveTo(id: string, index: number): EmailDocument
  duplicate(id: string, copyId?: string): string
  remove(id: string): EmailDocument
  setFields(id: string, fields: Record<string, unknown>, key?: string): EmailDocument
  setMeta(meta: { subject?: string; preheader?: string }, key?: string): EmailDocument
  undo(): EmailDocument
  redo(): EmailDocument
  subscribe(listener: (document: EmailDocument) => void): () => void
}
export function createEditor(options?: { document?: EmailDocument; historyLimit?: number; mergeWithin?: number; now?: () => number }): Editor
