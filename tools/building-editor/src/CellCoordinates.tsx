import type { Cell } from './tools'

interface Props {
  cell: Cell | null
}

export const CellCoordinates = ({ cell }: Props) => <div className="cell-coordinates">{cell ? `x ${cell.x}  y ${cell.y}` : 'x –  y –'}</div>
