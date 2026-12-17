interface Props {
  halfOnly: boolean
  onHalfOnly: (halfOnly: boolean) => void
  weld: boolean
  onWeld: (weld: boolean) => void
}

export const SnapOptions = ({ halfOnly, onHalfOnly, weld, onWeld }: Props) => (
  <div className="snap-options">
    <label>
      <input type="checkbox" checked={halfOnly} onChange={(e) => onHalfOnly(e.target.checked)} />
      Snap to half cells
    </label>
    <label>
      <input type="checkbox" checked={weld} onChange={(e) => onWeld(e.target.checked)} />
      Move identical points together
    </label>
  </div>
)
