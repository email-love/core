import type { DesignSystem } from './index.js'
import type { ComponentProblem } from './components.js'
export { FIELD_TYPES, CATEGORIES, componentProblems, addComponents } from './components.js'
export type { ComponentProblem } from './components.js'
export function checkDesignSystem(designSystem: DesignSystem | unknown): Promise<{ ok: boolean; problems: ComponentProblem[] }>
