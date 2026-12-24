interface Props {
  label: string
  disabled?: boolean
  onUse: () => void
}

// Tapped by one finger while another holds the panel open, which makes no click on a phone.
export const SecretAction = ({ label, disabled, onUse }: Props) => (
  <button type="button" className="real-main" disabled={disabled} onPointerDown={onUse}>
    {label}
  </button>
)
