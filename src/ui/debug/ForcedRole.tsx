import type { Role } from '../../shared/core/types'

interface Props {
  label: string
  id: string
  roles: Map<string, Role>
}

export const ForcedRole = ({ label, id, roles }: Props) => (
  <label>
    {label}
    <select onChange={(e) => (e.target.value ? roles.set(id, e.target.value as Role) : roles.delete(id))}>
      <option value="">random</option>
      <option value="impostor">impostor</option>
      <option value="crewmate">crewmate</option>
    </select>
  </label>
)
