import type { Component, DesignSystem, FieldType } from './index.js'
export type ComponentProblem = { component: string | null; message: string }
export const FIELD_TYPES: readonly FieldType[]
export const CATEGORIES: readonly ['header', 'hero', 'content', 'ecommerce', 'conversion', 'structure', 'footer']
/** The problem a template that doesn't open with <mj-wrapper> or <mj-section> gets. */
export const TEMPLATE_START: string
export function componentProblems(component: Component | unknown): string[]
export function addComponents<D extends DesignSystem>(designSystem: D, components: Component[] | Component): { designSystem: D; added: string[]; problems: ComponentProblem[] }
