interface Props {
  room: string
  shutRoom: string | null
  onShutRoom: (room: string | null) => void
}

export const DoorTest = ({ room, shutRoom, onShutRoom }: Props) => (
  <>
    <button className="primary" onClick={() => onShutRoom(shutRoom ? null : room)}>
      {shutRoom ? 'Open the doors' : 'Test the doors'}
    </button>
    {shutRoom && <p className="hint">Every door of {shutRoom} is shut in the 3D view, as the doors sabotage does in game.</p>}
  </>
)
