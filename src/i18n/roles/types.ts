import type { SpecialRole } from '../../shared/roles/roles'

export interface RoleTexts {
  name: string
  // The label of the power button.
  action: string
  power: string
  use: string
  limit: string
}

export type RoleTable = Record<SpecialRole, RoleTexts>
