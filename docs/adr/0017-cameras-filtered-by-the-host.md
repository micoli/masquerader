# Cameras are filtered by the host and rendered as a second view

A player watching a `Screen` sees what a `Camera` sees, which may be far outside their own sight. The host keeps filtering snapshots: it is told which camera a player watches and adds only what that camera sees (cone, range, walls and shut doors). The guest renders it as a true perspective view from the camera.

## Considered Options

- Send every player to whoever is at a screen and filter on the guest: simpler, but a modified guest learns every position, against the host being the only authority (ADR 0001).
- Show the isometric view cropped to a cone: reuses the renderer as it is, but a sweeping camera then makes no sense.

## Consequences

The watched camera is host state and must survive host migration (ADR 0009). The sweep is derived from the round's time, so every player and the host agree on what a camera sees. Walls cut for the isometric view have to hold up seen from any angle.
