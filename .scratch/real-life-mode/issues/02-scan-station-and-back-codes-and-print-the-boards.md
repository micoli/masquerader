# 02: Scan station and back codes, and print the boards

**Status:** done

**Blocked by:** 01

**Source:** migrated from GitHub issue 22

## Parent

[Spec](../spec.md)

## What to build

Players can scan a code with their phone, and the host can print the codes. A scanner screen, built on `qr-scanner`, opens from a button, closes after one reading and asks for the camera permission in the lobby. Codes carry only an opaque identifier, one kind for stations and one for players. The printable boards already exist (`tools/real-life-boards`, `npm run real-life-boards`); the identifiers they carry must not change.

Demoable on its own: scanning a printed code shows what kind of code it is and its number; anything else is refused with one neutral message.

## Acceptance criteria

- [x] The scanner opens from a button and closes after one reading
- [x] The camera permission is requested in the lobby, with a clear message when refused
- [x] A station code, a back code and a foreign QR code are told apart; a back code is never a rejoin link
- [x] Every refusal shows the same neutral message
- [x] The boards print with codes large enough for a back code (at least 8 cm) and a high error correction
- [x] The game reads the badge numbers and identifiers from the same table as the boards
- [x] Without a connection a scan is refused at once with its own message, and never queued
- [x] The identifier format is tested, including that nothing readable by a stranger is in it
- [x] Every player-facing string exists in English and French

## Comments

- The table of the codes moved to `src/shared/realLife/codes.json`, read by the game and by `tools/real-life-boards`.
- The browser scenarios scan with a fake camera that films a drawn code; real phones and paper are ticket 17.
