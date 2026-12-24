# 02: Scan station and back codes, and print the boards

**Status:** ready-for-agent

**Blocked by:** 01

**Source:** migrated from GitHub issue 22

## Parent

[Spec](../spec.md)

## What to build

Players can scan a code with their phone, and the host can print the codes. A scanner screen, built on `qr-scanner`, opens from a button, closes after one reading and asks for the camera permission in the lobby. Codes carry only an opaque identifier, one kind for stations and one for players. The printable boards already exist (`tools/real-life-boards`, `npm run real-life-boards`); the identifiers they carry must not change.

Demoable on its own: scanning a printed code shows what kind of code it is and its number; anything else is refused with one neutral message.

## Acceptance criteria

- [ ] The scanner opens from a button and closes after one reading
- [ ] The camera permission is requested in the lobby, with a clear message when refused
- [ ] A station code, a back code and a foreign QR code are told apart; a back code is never a rejoin link
- [ ] Every refusal shows the same neutral message
- [x] The boards print with codes large enough for a back code (at least 8 cm) and a high error correction
- [ ] The game reads the badge numbers and identifiers from the same table as the boards
- [ ] Without a connection a scan is refused at once with its own message, and never queued
- [ ] The identifier format is tested, including that nothing readable by a stranger is in it
- [ ] Every player-facing string exists in English and French
